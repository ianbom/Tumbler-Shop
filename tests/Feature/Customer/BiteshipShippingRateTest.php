<?php

use App\Actions\Stock\FinalizeReservedStockAction;
use App\Models\Cart;
use App\Models\CustomerAddress;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Product;
use App\Models\SiteSetting;
use App\Models\User;
use App\Models\Voucher;
use App\Services\Customer\CheckoutService;
use App\Services\Integrations\BiteshipService;
use App\Services\Settings\SiteSettingService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

uses(RefreshDatabase::class);

it('discards invalid shipping prices while preserving explicit free shipping', function () {
    $prices = [[], ['price' => null], ['price' => 'invalid'], ['price' => -1], ['price' => 0], ['shipping_fee' => 16000]];
    Http::fake(['api.biteship.com/v1/rates/couriers' => Http::response([
        'pricing' => array_map(fn ($price) => ['courier_company' => 'jne', 'courier_type' => 'reg', ...$price], $prices),
    ])]);
    $rates = app(BiteshipService::class)->shippingRates(['postal_code' => '40123', 'latitude' => -6.8, 'longitude' => 107.6], [['name' => 'Test', 'weight' => 100, 'quantity' => 1, 'value' => 100000]]);

    expect(array_column($rates, 'price'))->toBe([0.0, 16000.0]);
});

it('cancels checkout without stock or voucher reservations when DOKU creation fails', function (string $outcome) {
    $checkoutResponse = match ($outcome) {
        'timeout' => fn () => throw new ConnectionException('DOKU timeout'),
        'server_error' => Http::response(['error' => 'Unavailable'], 503),
        'malformed_rejection' => Http::response([], 400),
        'duplicate_order' => Http::response(['error_messages' => ['duplicate invoice_number']], 400),
    };
    [$customer, $address] = createCheckoutShippingCart([1], checkoutResponse: $checkoutResponse);
    $voucher = Voucher::query()->create(['code' => 'REVIEW10', 'name' => 'Review test', 'discount_type' => 'percentage', 'discount_value' => 10, 'is_active' => true]);
    $this->actingAs($customer)->postJson(route('checkout.voucher.apply'), ['voucher_code' => 'REVIEW10'])->assertOk();
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();
    $payload = ['customer_address_id' => $address->id, 'shipping_rate_id' => $rate['id'], 'idempotency_key' => (string) Str::uuid(), 'payment_method' => 'qris', 'no_return_refund_agreed' => true];

    $this->postJson(route('checkout.place-order'), $payload)->assertUnprocessable()->assertJsonValidationErrors('payment');
    $order = Order::query()->sole();
    expect($order->payment_status)->toBe('failed')
        ->and($order->payment->transaction_status)->toBe('failed')
        ->and($order->stock_released_at)->not->toBeNull()
        ->and($voucher->fresh()->used_count)->toBe(0)
        ->and($order->items->first()->variant->reserved_stock)->toBe(0)
        ->and(Cart::query()->sole()->items()->count())->toBe(1);
    expect($order->payment->raw_response['checkout_error']['type'] ?? null)->toBe(
        $outcome === 'timeout' ? ConnectionException::class : RuntimeException::class,
    )->and($order->payment->raw_response['checkout_error']['code'] ?? null)->toBe(match ($outcome) {
        'server_error' => 503,
        'malformed_rejection', 'duplicate_order' => 400,
        default => 0,
    });
    $sent = count(Http::recorded());
    $this->postJson(route('checkout.place-order'), $payload)->assertUnprocessable()
        ->assertJsonPath('retry_allowed', true);
    expect(Order::query()->count())->toBe(1)
        ->and($order->fresh()->payment_status)->toBe('failed')
        ->and($order->payment->fresh()->transaction_status)->toBe('failed')
        ->and($order->items->first()->variant->fresh()->reserved_stock)->toBe(0)
        ->and($order->items->first()->variant->fresh()->stock)->toBe(10)
        ->and($voucher->fresh()->used_count)->toBe(0)
        ->and(count(Http::recorded()))->toBe($sent);
})->with(['timeout', 'server_error', 'malformed_rejection', 'duplicate_order']);

it('keeps an accepted DOKU checkout pending when its link cannot be validated or saved', function (string $outcome) {
    config(['services.doku.is_production' => true]);
    [$customer, $address] = createCheckoutShippingCart([1], checkoutResponse: function (Request $request) use ($outcome) {
        $url = match ($outcome) {
            'invalid redirect' => 'https://checkout.doku.com.example.test/pay',
            'missing redirect' => null,
            'save failure' => 'https://checkout.doku.com/checkout-link-v2/test',
        };

        return Http::response(['response' => [
            'order' => ['invoice_number' => $request['order']['invoice_number'], 'amount' => $request['order']['amount']],
            'payment' => ['url' => $url, 'expired_date' => now()->addHour()->setTimezone('Asia/Jakarta')->format('YmdHis')],
        ]]);
    });
    if ($outcome === 'save failure') {
        Payment::updating(function (Payment $payment): void {
            if ($payment->isDirty('checkout_url')) {
                throw new RuntimeException('Simulated checkout persistence failure');
            }
        });
    }
    $voucher = Voucher::query()->create(['code' => 'KEEP10', 'name' => 'Pending test', 'discount_type' => 'percentage', 'discount_value' => 10, 'is_active' => true]);
    $this->actingAs($customer)->postJson(route('checkout.voucher.apply'), ['voucher_code' => $voucher->code])->assertOk();
    $rate = $this->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();
    $payload = ['customer_address_id' => $address->id, 'shipping_rate_id' => $rate['id'], 'idempotency_key' => (string) Str::uuid(), 'payment_method' => 'qris', 'no_return_refund_agreed' => true];

    $this->postJson(route('checkout.place-order'), $payload)->assertUnprocessable()
        ->assertJsonValidationErrors('payment')->assertJsonMissingPath('retry_allowed');
    $sent = count(Http::recorded());
    $this->postJson(route('checkout.place-order'), $payload)->assertUnprocessable()
        ->assertJsonValidationErrors('payment')->assertJsonMissingPath('retry_allowed');

    $order = Order::query()->sole();
    expect($order->payment_status)->toBe('pending')
        ->and($order->payment->transaction_status)->toBe('pending')
        ->and($order->payment->checkout_url)->toBeNull()
        ->and($order->payment->failure_reason)->not->toBeNull()
        ->and($order->stock_released_at)->toBeNull()
        ->and($voucher->fresh()->used_count)->toBe(1)
        ->and($order->items->first()->variant->reserved_stock)->toBe(1)
        ->and(Cart::query()->sole()->items()->count())->toBe(1)
        ->and(count(Http::recorded()))->toBe($sent);
})->with(['invalid redirect', 'missing redirect', 'save failure']);

it('releases reservations only for a confirmed DOKU rejection', function () {
    [$customer, $address] = createCheckoutShippingCart([1], checkoutResponse: Http::response(['error_messages' => ['order.amount must greater than 0']], 400));
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();
    $this->postJson(route('checkout.place-order'), ['customer_address_id' => $address->id, 'shipping_rate_id' => $rate['id'], 'idempotency_key' => (string) Str::uuid(), 'payment_method' => 'qris', 'no_return_refund_agreed' => true])->assertUnprocessable();

    $order = Order::query()->sole();
    expect($order->payment_status)->toBe('failed')
        ->and($order->stock_released_at)->not->toBeNull()
        ->and($order->items->first()->variant->reserved_stock)->toBe(0)
        ->and(Cart::query()->sole()->items()->count())->toBe(1);
});

it('retries a failed DOKU checkout with a new key without losing the cart or double reserving', function () {
    $attempts = 0;
    [$customer, $address] = createCheckoutShippingCart([1], checkoutResponse: function (Request $request) use (&$attempts) {
        if (++$attempts === 1) {
            return Http::response(['error' => 'Unavailable'], 503);
        }

        return Http::response(['response' => [
            'order' => ['invoice_number' => $request['order']['invoice_number']],
            'payment' => ['url' => 'https://sandbox.doku.com/checkout-link-v2/retry', 'expired_date' => now()->addMinutes(30)->setTimezone('Asia/Jakarta')->format('YmdHis')],
        ]]);
    });
    $variant = Cart::sole()->items()->first()->variant;
    DB::table('variant_costs')->insert(['variant_id' => $variant->id, 'cost' => 12000]);
    $variant->product->flashSale()->create();
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();
    $payload = ['customer_address_id' => $address->id, 'shipping_rate_id' => $rate['id'], 'idempotency_key' => (string) Str::uuid(), 'payment_method' => 'qris', 'no_return_refund_agreed' => true];
    $this->postJson(route('checkout.place-order'), $payload)->assertUnprocessable()->assertJsonPath('retry_allowed', true);
    $this->postJson(route('checkout.place-order'), $payload)->assertUnprocessable();
    expect($attempts)->toBe(1)->and(Cart::query()->sole()->items()->count())->toBe(1);
    $this->postJson(route('checkout.place-order'), [...$payload, 'idempotency_key' => (string) Str::uuid()])->assertOk();

    $item = Order::latest('id')->first()->items->first();
    expect((float) $item->analytics_snapshot['cost'])->toBe(12000.0)
        ->and($item->analytics_snapshot['flash'])->toBeTrue()
        ->and($item->toArray())->not->toHaveKey('analytics_snapshot');

    expect($attempts)->toBe(2)
        ->and(Order::query()->count())->toBe(2)
        ->and(Order::query()->oldest('id')->first()->payment->checkout_url)->toBeNull()
        ->and(Order::query()->latest('id')->first()->items->first()->variant->reserved_stock)->toBe(1)
        ->and(Order::query()->latest('id')->first()->items->first()->variant->stock)->toBe(10)
        ->and(Cart::query()->sole()->items()->count())->toBe(0);
});

it('shows inactive QRIS configuration errors without losing the cart or reserving stock', function () {
    [$customer, $address] = createCheckoutShippingCart([1], checkoutResponse: Http::response(['message' => ['PAYMENT CHANNEL IS INACTIVE']], 400));
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();
    $payload = ['customer_address_id' => $address->id, 'shipping_rate_id' => $rate['id'], 'idempotency_key' => (string) Str::uuid(), 'payment_method' => 'qris', 'no_return_refund_agreed' => true];
    $this->postJson(route('checkout.place-order'), $payload)
        ->assertUnprocessable()
        ->assertJsonPath('retry_allowed', true)
        ->assertJsonPath('errors.payment.0', 'QRIS DOKU belum aktif untuk Client ID ini. Periksa aktivasi metode pembayaran dan pengaturan Checkout di dashboard DOKU atau hubungi admin.');

    $order = Order::query()->sole();
    expect($order->payment_status)->toBe('failed')
        ->and($order->payment->failure_reason)->toContain('QRIS DOKU belum aktif')
        ->and($order->payment->raw_response['checkout_creation_uncertain'])->toBeFalse()
        ->and($order->items->first()->variant->reserved_stock)->toBe(0)
        ->and(Cart::query()->sole()->items()->count())->toBe(1);

    $this->postJson(route('checkout.place-order'), $payload)
        ->assertUnprocessable()
        ->assertJsonPath('retry_allowed', true);
    expect(Order::query()->count())->toBe(1);
    Http::assertSentCount(3);
});

it('uses one rounded IDR total in checkout and DOKU', function () {
    [$customer, $address, $products] = createCheckoutShippingCart([1]);
    $products[0]->variants()->sole()->update(['regular_price' => 100001]);
    Cart::query()->sole()->items()->update(['price_snapshot' => 100001]);
    Voucher::query()->create(['code' => 'ROUND10', 'name' => 'Round test', 'discount_type' => 'percentage', 'discount_value' => 10, 'is_active' => true]);
    $this->actingAs($customer)->postJson(route('checkout.voucher.apply'), ['voucher_code' => 'ROUND10'])->assertOk()->assertJsonPath('summary.total', 90001);
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();
    $this->postJson(route('checkout.place-order'), ['customer_address_id' => $address->id, 'shipping_rate_id' => $rate['id'], 'idempotency_key' => (string) Str::uuid(), 'payment_method' => 'qris', 'no_return_refund_agreed' => true])->assertSuccessful();

    $order = Order::query()->sole();
    expect($order->grand_total)->toBe('110001.00')->and($order->payment->gross_amount)->toBe('110001.00');
    Http::assertSent(function (Request $request): bool {
        return str_contains($request->url(), '/checkout/v1/payment')
            && $request['order']['amount'] === 110001
            && $request['payment']['payment_method_types'] === ['QRIS'];
    });
});

it('reuses one DOKU checkout without reserving twice and hides paid links', function (bool $production, string $host) {
    config(['services.doku.is_production' => $production]);
    [$customer, $address] = createCheckoutShippingCart([1]);
    SiteSetting::query()->create(['key' => 'payment_expiry_duration', 'value' => '30']);
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();
    $payload = ['customer_address_id' => $address->id, 'shipping_rate_id' => $rate['id'], 'idempotency_key' => (string) Str::uuid(), 'payment_method' => 'qris', 'no_return_refund_agreed' => true];
    $first = $this->postJson(route('checkout.place-order'), $payload)->assertOk()
        ->assertJsonPath('redirect_url', 'https://'.$host.'/checkout-link-v2/test')->json();
    $this->postJson(route('checkout.place-order'), $payload)->assertOk()->assertExactJson($first);
    $order = Order::query()->sole();
    expect($order->payment->transaction_status)->toBe('pending')
        ->and($order->payment->provider_reference)->toBe($order->order_number)
        ->and($order->stock_reserved_at)->not->toBeNull()
        ->and($order->payment->create_request_id)->not->toBeEmpty()
        ->and($order->payment->raw_response['expiry_minutes'])->toBe(30)
        ->and($order->items->first()->variant->reserved_stock)->toBe(1);
    Http::assertSentCount(3);
    $order->update(['payment_status' => 'paid']);
    $order->payment->update(['paid_at' => now(), 'transaction_status' => 'success']);
    $this->postJson(route('checkout.place-order'), $payload)->assertUnprocessable();
    Http::assertSentCount(3);
})->with([[false, 'sandbox.doku.com'], [true, 'checkout.doku.com']]);

it('rejects invalid DOKU configuration before creating reservations', function (string $key, mixed $value) {
    [$customer, $address] = createCheckoutShippingCart([1]);
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();
    if ($key === 'expiry') {
        SiteSetting::query()->create(['key' => 'payment_expiry_duration', 'value' => $value]);
    } else {
        config(['services.doku.'.$key => $value]);
    }
    $this->postJson(route('checkout.place-order'), ['customer_address_id' => $address->id, 'shipping_rate_id' => $rate['id'], 'idempotency_key' => (string) Str::uuid(), 'payment_method' => 'qris', 'no_return_refund_agreed' => true])->assertUnprocessable()->assertJsonValidationErrors('payment');
    expect(Order::query()->count())->toBe(0)
        ->and(Cart::query()->sole()->items->first()->variant->reserved_stock)->toBe(0);
    Http::assertSentCount(1);
})->with([['expiry', ''], ['expiry', '0'], ['expiry', '10081'], ['expiry', '1.5'], ['client_id', ''], ['secret_key', null]]);

it('does not overwrite payment evidence arriving before the DOKU create response', function () {
    [$customer, $address] = createCheckoutShippingCart([1], checkoutResponse: function (Request $request) {
        $payment = Payment::query()->sole();
        expect($payment->create_request_id)->toBe($request->header('Request-Id')[0]);
        $payment->order->update(['payment_status' => 'paid', 'order_status' => 'paid']);
        $payment->update(['transaction_status' => 'success', 'paid_at' => now(), 'raw_response' => [...$payment->raw_response, 'notification' => ['transaction' => ['status' => 'SUCCESS']]]]);

        return Http::response(['response' => [
            'order' => ['invoice_number' => $request['order']['invoice_number']],
            'payment' => ['url' => 'https://sandbox.doku.com/checkout-link-v2/test', 'expired_date' => now()->addMinutes(30)->setTimezone('Asia/Jakarta')->format('YmdHis')],
        ]]);
    });
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();
    $this->postJson(route('checkout.place-order'), ['customer_address_id' => $address->id, 'shipping_rate_id' => $rate['id'], 'idempotency_key' => (string) Str::uuid(), 'payment_method' => 'qris', 'no_return_refund_agreed' => true])->assertOk()->assertJsonPath('redirect_url', null);
    $payment = Payment::query()->sole();
    expect($payment->transaction_status)->toBe('success')->and($payment->paid_at)->not->toBeNull()
        ->and($payment->raw_response['notification']['transaction']['status'])->toBe('SUCCESS');
});

beforeEach(function () {
    config(['services.biteship.api_key' => 'test-key', 'services.doku.client_id' => 'test-client', 'services.doku.secret_key' => 'test-secret', 'services.doku.is_production' => false]);
    Mail::fake();
    Http::preventStrayRequests();

    foreach ([
        'store_name' => 'Test Store',
        'store_phone' => '081234567890',
        'store_address' => 'Jl. Store No. 1',
        'store_postal_code' => '60111',
        'store_latitude' => '-7.2575',
        'store_longitude' => '112.7521',
    ] as $key => $value) {
        SiteSetting::query()->create(['key' => $key, 'value' => $value]);
    }

});

function createCheckoutShippingCart(array $quantities = [4], bool $withDimensions = true, int $nextRatePrice = 20000, mixed $checkoutResponse = null, ?Closure $onRateRefresh = null): array
{
    $rate = [
        'courier_company' => 'jne',
        'courier_type' => 'reg',
        'courier_service_name' => 'Reguler',
        'duration' => '2 - 3 days',
        'price' => 20000,
    ];
    $rateRequests = 0;
    $dokuProduction = config('services.doku.is_production') === true;
    $dokuApiHost = $dokuProduction ? 'api.doku.com' : 'api-sandbox.doku.com';
    $dokuCheckoutHost = $dokuProduction ? 'checkout.doku.com' : 'sandbox.doku.com';
    Http::fake([
        'api.biteship.com/v1/rates/couriers' => function () use (&$rateRequests, $rate, $nextRatePrice, $onRateRefresh) {
            $rateRequests++;
            if ($rateRequests > 1 && $onRateRefresh) {
                $onRateRefresh();
            }

            return Http::response(['pricing' => [[...$rate, 'price' => $rateRequests > 1 ? $nextRatePrice : $rate['price']]]]);
        },
        $dokuApiHost.'/checkout/v1/payment' => $checkoutResponse ?? function (Request $request) use ($dokuCheckoutHost) {
            return Http::response(['response' => [
                'order' => ['invoice_number' => $request['order']['invoice_number'], 'amount' => $request['order']['amount']],
                'payment' => ['url' => 'https://'.$dokuCheckoutHost.'/checkout-link-v2/test', 'expired_date' => now()->addMinutes($request['payment']['payment_due_date'])->setTimezone('Asia/Jakarta')->format('YmdHis')],
            ]]);
        },
        'api.biteship.com/v1/orders' => Http::response(['id' => 'test-booking', 'status' => 'confirmed']),
    ]);
    $customer = User::factory()->create();
    $address = CustomerAddress::query()->create([
        'user_id' => $customer->id,
        'recipient_name' => $customer->name,
        'recipient_phone' => '081234567890',
        'province' => 'Jawa Barat',
        'city' => 'Bandung',
        'district' => 'Coblong',
        'postal_code' => '40123',
        'latitude' => '-6.8841',
        'longitude' => '107.6137',
        'full_address' => 'Jl. Customer No. 1',
    ]);
    $cart = Cart::query()->create(['user_id' => $customer->id]);
    $products = [];

    foreach ($quantities as $index => $quantity) {
        $product = Product::query()->create([
            'name' => 'Shipping product '.$index,
            'slug' => 'shipping-'.Str::uuid(),
            'status' => 'published',
        ]);
        $variant = $product->variants()->create([
            'sku' => 'SHIP-'.Str::uuid(), 'regular_price' => 100000, 'stock' => 10, 'reserved_stock' => 0, 'is_active' => true,
            'weight' => 100 + $index * 150,
            'length' => $withDimensions ? 10 : null,
            'width' => $withDimensions ? 5 : null,
            'height' => $withDimensions ? 8 : null,
        ]);
        $cart->items()->create([
            'product_id' => $product->id,
            'product_variant_id' => $variant->id,
            'quantity' => $quantity,
            'price_snapshot' => 100000,
        ]);
        $products[] = $product;
    }

    return [$customer, $address, $products];
}

test('shipping rates use store and destination postal codes', function () {
    config(['services.biteship.api_key' => 'test-key']);
    $settings = new class extends SiteSettingService
    {
        public function get(string $key, ?string $default = null): ?string
        {
            return match ($key) {
                'store_postal_code' => '60111',
                'store_latitude' => '-7.2575',
                'store_longitude' => '112.7521',
                default => $default,
            };
        }

        public function first(array $keys, ?string $default = null): ?string
        {
            return $default;
        }
    };

    Http::fake([
        'api.biteship.com/v1/rates/couriers' => Http::response([
            'pricing' => [
                [
                    'company' => 'jne',
                    'courier_name' => 'JNE',
                    'courier_code' => 'jne',
                    'courier_service_name' => 'Reguler',
                    'courier_service_code' => 'reg',
                    'description' => 'Layanan reguler',
                    'duration' => '2 - 3 days',
                    'shipping_fee' => 16000,
                    'type' => 'reg',
                ],
            ],
        ]),
    ]);

    $rates = (new BiteshipService($settings))->shippingRates([
        'postal_code' => '40123',
        'latitude' => '-6.8841',
        'longitude' => '107.6137',
    ], [
        [
            'name' => 'Khimar',
            'description' => 'SKU-1',
            'value' => 150000,
            'quantity' => 1,
            'weight' => 500,
        ],
    ]);

    Http::assertSent(fn ($request): bool => $request->url() === 'https://api.biteship.com/v1/rates/couriers'
        && $request['origin_postal_code'] === '60111'
        && $request['destination_postal_code'] === '40123'
        && $request['origin_latitude'] === -7.2575
        && $request['destination_latitude'] === -6.8841
        && ! isset($request['origin_area_id'], $request['destination_area_id']));

    expect($rates)->toHaveCount(1)
        ->and($rates[0]['courier_company'])->toBe('jne')
        ->and($rates[0]['courier_type'])->toBe('reg')
        ->and($rates[0]['courier_service_name'])->toBe('Reguler')
        ->and($rates[0]['price'])->toBe(16000.0);
});

it('quotes and books matching unit weights and dimensions from the order snapshot', function (array $quantities, bool $withDimensions) {
    [$customer, $address, $products] = createCheckoutShippingCart($quantities, $withDimensions);
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])
        ->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();
    $result = $this->postJson(route('checkout.place-order'), [
        'customer_address_id' => $address->id,
        'shipping_rate_id' => $rate['id'],
        'idempotency_key' => (string) Str::uuid(),
        'payment_method' => 'qris', 'no_return_refund_agreed' => true,
    ])->assertOk()->json();
    $order = Order::query()->findOrFail($result['order_id']);

    foreach ($products as $index => $product) {
        expect($order->items()->where('product_id', $product->id)->firstOrFail()->weight)->toBe((100 + $index * 150) * $quantities[$index]);
        $product->variants()->update(['weight' => 7777, 'length' => 77, 'width' => 77, 'height' => 77]);
    }

    app(FinalizeReservedStockAction::class)->execute($order);
    $order->update(['order_status' => 'ready_to_ship', 'payment_status' => 'paid']);
    $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
    $this->actingAs($admin)->post(route('admin.orders.shipments.store', $order), ['source' => 'order_detail'])->assertSessionHasNoErrors();

    $quoteRequests = Http::recorded(fn (Request $request): bool => $request->url() === 'https://api.biteship.com/v1/rates/couriers');
    $bookingRequest = Http::recorded(fn (Request $request): bool => $request->url() === 'https://api.biteship.com/v1/orders')->sole()[0];
    expect($quoteRequests)->toHaveCount(2);

    foreach ($quoteRequests as [$quoteRequest]) {
        $fields = ['name', 'value', 'quantity', 'weight', 'length', 'width', 'height'];
        $quoteItems = collect($quoteRequest['items'])->map(fn (array $item): array => Arr::only($item, $fields))->keyBy('name')->all();
        $bookingItems = collect($bookingRequest['items'])->map(fn (array $item): array => Arr::only($item, $fields))->keyBy('name')->all();
        expect($bookingItems)->toEqual($quoteItems);

        foreach ($quantities as $index => $quantity) {
            $item = $quoteItems['Shipping product '.$index];
            expect($item['quantity'])->toBe($quantity)->and($item['weight'])->toBe(100 + $index * 150);

            if ($withDimensions) {
                expect(Arr::only($item, ['length', 'width', 'height']))->toBe(['length' => 10, 'width' => 5, 'height' => 8]);
            } else {
                expect($item)->not->toHaveKeys(['length', 'width', 'height']);
            }
        }
    }

    expect($bookingRequest['courier_company'])->toBe('jne')->and($bookingRequest['courier_type'])->toBe('reg');
    expect($order->fresh()->shipping_cost)->toBe('20000.00')
        ->and($order->fresh()->grand_total)->toBe(number_format(array_sum($quantities) * 100000 + 20000, 2, '.', ''));
})->with([
    'single item' => [[1], true],
    'reported quantity four' => [[4], true],
    'multiple products' => [[4, 2], true],
]);

it('rejects a selected rate when variant shipping attributes change', function (array $changes) {
    [$customer, $address, $products] = createCheckoutShippingCart();
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])
        ->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();
    $products[0]->variants()->firstOrFail()->update($changes);

    $this->postJson(route('checkout.place-order'), [
        'customer_address_id' => $address->id,
        'shipping_rate_id' => $rate['id'],
        'idempotency_key' => (string) Str::uuid(),
        'payment_method' => 'qris', 'no_return_refund_agreed' => true,
    ])->assertUnprocessable()->assertJsonValidationErrors('shipping_rate_id')
        ->assertJsonPath('errors.shipping_rate_id.0', 'Keranjang berubah. Pilih ulang ongkir.');

    expect(Order::query()->count())->toBe(0);
    Http::assertSentCount(1);
})->with([
    'weight' => [['weight' => 101]],
    'length' => [['length' => 11]],
    'width' => [['width' => 6]],
    'height' => [['height' => 9]],
]);

it('rejects invalid variant dimensions before requesting rates', function (string $field, ?int $value) {
    [$customer, $address, $products] = createCheckoutShippingCart();
    $variant = $products[0]->variants()->sole();
    $variant->update([$field => $value]);

    $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])
        ->assertUnprocessable()->assertJsonValidationErrors('shipping');

    expect(Order::query()->count())->toBe(0)->and($variant->fresh()->reserved_stock)->toBe(0);
    Http::assertNothingSent();
})->with(['weight', 'length', 'width', 'height'])->with([null, 0, -1]);

it('rejects invalid variant dimensions after selecting a rate without creating an order', function (string $field, ?int $value) {
    [$customer, $address, $products] = createCheckoutShippingCart();
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();
    $variant = $products[0]->variants()->sole();
    $variant->update([$field => $value]);

    $this->postJson(route('checkout.place-order'), [
        'customer_address_id' => $address->id, 'shipping_rate_id' => $rate['id'],
        'idempotency_key' => (string) Str::uuid(), 'payment_method' => 'qris', 'no_return_refund_agreed' => true,
    ])->assertUnprocessable()->assertJsonValidationErrors('shipping');

    expect(Order::query()->count())->toBe(0)->and($variant->fresh()->reserved_stock)->toBe(0);
    Http::assertSentCount(1);
})->with(['weight', 'length', 'width', 'height'])->with([null, 0, -1]);

it('does not invalidate a shipping quote when the product description changes', function () {
    [$customer, $address, $products] = createCheckoutShippingCart();
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();
    $products[0]->update(['description' => 'Deskripsi diperbarui']);

    $this->postJson(route('checkout.place-order'), [
        'customer_address_id' => $address->id, 'shipping_rate_id' => $rate['id'],
        'idempotency_key' => (string) Str::uuid(), 'payment_method' => 'qris', 'no_return_refund_agreed' => true,
    ])->assertOk();

    $item = Order::query()->sole()->items()->sole();
    expect($item->weight)->toBe(400)->and($item->length)->toBe(10)->and($item->width)->toBe(5)->and($item->height)->toBe(8);
});

it('uses distinct sizes for two variants of the same product', function () {
    [$customer, $address, $products] = createCheckoutShippingCart([4]);
    $variant = $products[0]->variants()->create([
        'sku' => 'SECOND-VARIANT', 'regular_price' => 165000, 'sale_price' => 150000, 'stock' => 10, 'is_active' => true,
        'weight' => 350, 'length' => 20, 'width' => 15, 'height' => 12,
    ]);
    Cart::query()->sole()->items()->create([
        'product_id' => $products[0]->id, 'product_variant_id' => $variant->id,
        'quantity' => 2, 'price_snapshot' => 150000,
    ]);
    expect(collect(app(CheckoutService::class)->pageData($customer)['cartItems'])->sum('weight'))->toBe(1100);
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();
    $this->postJson(route('checkout.place-order'), [
        'customer_address_id' => $address->id, 'shipping_rate_id' => $rate['id'],
        'idempotency_key' => (string) Str::uuid(), 'payment_method' => 'qris', 'no_return_refund_agreed' => true,
    ])->assertOk();

    $item = Order::query()->sole()->items()->where('product_variant_id', $variant->id)->sole();
    expect($item->weight)->toBe(700)->and($item->length)->toBe(20)->and($item->width)->toBe(15)->and($item->height)->toBe(12);
    expect((float) $item->price)->toBe(150000.0);
    Http::assertSent(fn (Request $request): bool => str_contains($request->url(), '/rates/couriers')
        && collect($request['items'])->firstWhere('description', 'SECOND-VARIANT')['weight'] === 350);

    $order = Order::query()->sole();
    app(FinalizeReservedStockAction::class)->execute($order);
    $order->update(['order_status' => 'ready_to_ship', 'payment_status' => 'paid']);
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]))
        ->post(route('admin.orders.shipments.store', $order), ['source' => 'order_detail'])->assertSessionHasNoErrors();
    $booking = Http::recorded(fn (Request $request): bool => str_ends_with($request->url(), '/v1/orders'))->sole()[0];
    $items = collect($booking['items'])->keyBy('sku');
    expect($items['SECOND-VARIANT']['weight'])->toBe(350)->and($items['SECOND-VARIANT']['quantity'])->toBe(2)
        ->and(Arr::only($items['SECOND-VARIANT'], ['length', 'width', 'height']))->toEqual(['length' => 20, 'width' => 15, 'height' => 12])
        ->and($items[$products[0]->variants()->oldest('id')->firstOrFail()->sku]['weight'])->toBe(100);
});

it('rechecks locked variant dimensions after refreshing the provider quote', function (?int $weight) {
    $variant = null;
    [$customer, $address, $products] = createCheckoutShippingCart(onRateRefresh: function () use (&$variant, $weight) {
        $variant->update(['weight' => $weight]);
    });
    $variant = $products[0]->variants()->sole();
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();

    $this->postJson(route('checkout.place-order'), [
        'customer_address_id' => $address->id, 'shipping_rate_id' => $rate['id'],
        'idempotency_key' => (string) Str::uuid(), 'payment_method' => 'qris', 'no_return_refund_agreed' => true,
    ])->assertUnprocessable()->assertJsonValidationErrors($weight ? 'shipping_rate_id' : 'shipping');

    expect(Order::query()->count())->toBe(0)->and($variant->fresh()->reserved_stock)->toBe(0);
    Http::assertSentCount(2);
})->with([101, null]);

it('rejects a selected rate when Biteship changes the price before payment', function () {
    [$customer, $address] = createCheckoutShippingCart(nextRatePrice: 40000);
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])
        ->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();

    $this->postJson(route('checkout.place-order'), [
        'customer_address_id' => $address->id,
        'shipping_rate_id' => $rate['id'],
        'idempotency_key' => (string) Str::uuid(),
        'payment_method' => 'qris', 'no_return_refund_agreed' => true,
    ])->assertUnprocessable()->assertJsonValidationErrors('shipping_rate_id')
        ->assertJsonPath('errors.shipping_rate_id.0', 'Ongkir berubah. Pilih ulang ongkir.');

    expect(Order::query()->count())->toBe(0);
    Http::assertSentCount(2);
});

it('requires a listed payment method before any reservation or external request', function (mixed $method) {
    [$customer, $address] = createCheckoutShippingCart([1]);
    $this->actingAs($customer)->postJson(route('checkout.place-order'), [
        'customer_address_id' => $address->id, 'shipping_rate_id' => 'unused',
        'idempotency_key' => (string) Str::uuid(), 'no_return_refund_agreed' => true,
        'payment_method' => $method,
    ])->assertUnprocessable()->assertJsonValidationErrors('payment_method');
    expect(Order::count())->toBe(0)->and(Cart::query()->sole()->items()->count())->toBe(1);
    Http::assertNothingSent();
})->with([null, '', 'va', 'va_bca', 'va_mandiri', 'va_bni', 'va_bri', 'va_bsi', 'va_permata', 'va_cimb', 'va_danamon', 'va_btn', 'va_bnc', 'credit_card', [['va_bca']]]);

it('exposes only QRIS and rejects a bank switch on an existing checkout', function () {
    [$customer, $address] = createCheckoutShippingCart([1]);
    $rate = $this->actingAs($customer)->postJson(route('checkout.shipping-rates'), ['customer_address_id' => $address->id])->assertOk()->json('rates.0');
    $this->postJson(route('checkout.shipping-rate'), ['shipping_rate_id' => $rate['id']])->assertOk();
    $payload = ['customer_address_id' => $address->id, 'shipping_rate_id' => $rate['id'], 'idempotency_key' => (string) Str::uuid(), 'payment_method' => 'qris', 'no_return_refund_agreed' => true];
    $this->postJson(route('checkout.place-order'), $payload)->assertOk();
    $this->postJson(route('checkout.place-order'), [...$payload, 'payment_method' => 'va_bni'])->assertUnprocessable()->assertJsonValidationErrors('payment_method');
    expect(Order::query()->sole()->payment->payment_method)->toBe('qris');
    Http::assertSent(fn (Request $request): bool => str_contains($request->url(), '/checkout/v1/payment') && $request['payment']['payment_method_types'] === ['QRIS']);
});
