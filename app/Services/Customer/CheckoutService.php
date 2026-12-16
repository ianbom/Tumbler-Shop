<?php

namespace App\Services\Customer;

use App\Actions\Stock\ReleaseStockReservationAction;
use App\Actions\Vouchers\ReleaseVoucherReservationAction;
use App\Exceptions\DokuCheckoutResponseException;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\CustomerAddress;
use App\Models\Order;
use App\Models\Payment;
use App\Models\ProductVariant;
use App\Models\User;
use App\Models\Voucher;
use App\Services\Integrations\BiteshipService;
use App\Services\Integrations\DokuService;
use App\Services\Settings\SiteSettingService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\QueryException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CheckoutService
{
    private const CHECKOUT_PENDING_MESSAGE = 'DOKU sudah menerima pesanan, tetapi tautan pembayaran belum tersedia. Periksa pesanan Anda atau hubungi admin.';

    public function __construct(
        private readonly BiteshipService $biteship,
        private readonly DokuService $doku,
        private readonly SiteSettingService $settings,
        private readonly ReleaseStockReservationAction $releaseStock,
        private readonly ReleaseVoucherReservationAction $releaseVoucher,
    ) {}

    public function pageData(User $user): array
    {
        $this->forgetExpiredCheckoutSession();

        $items = $this->cartItems($user);
        $addresses = $this->addresses($user);
        $voucherCode = session('checkout.voucher_code');
        $voucher = is_string($voucherCode) ? $this->validVoucher($voucherCode, (float) $items->sum('subtotal')) : null;
        $discount = $voucher ? $this->discountAmount($voucher, (float) $items->sum('subtotal')) : 0.0;
        $rate = $this->selectedRate();

        return [
            'cartItems' => $items->values()->all(),
            'addresses' => $addresses,
            'defaultAddressId' => collect($addresses)->firstWhere('is_default', true)['id'] ?? ($addresses[0]['id'] ?? null),
            'storeLocation' => [
                'latitude' => $this->settings->get('store_latitude'),
                'longitude' => $this->settings->get('store_longitude'),
            ],
            'appliedVoucher' => $voucher ? $this->voucherPayload($voucher, $discount) : null,
            'selectedShippingRate' => $rate,
            'summary' => $this->summary($items, (float) ($rate['price'] ?? 0), $discount),
        ];
    }

    /**
     * @return array{is_empty: bool, has_unavailable_items: bool}
     */
    public function cartAvailability(User $user): array
    {
        $items = $this->cartItems($user);

        return [
            'is_empty' => $items->isEmpty(),
            'has_unavailable_items' => $items->contains(fn (array $item): bool => ! $item['is_available']),
        ];
    }

    public function shippingRates(User $user, int $addressId): array
    {
        $address = $this->ownedAddress($user, $addressId);
        if (! filled($address->postal_code)) {
            throw ValidationException::withMessages(['customer_address_id' => 'Alamat belum memiliki postal code.']);
        }

        if (! $this->hasCoordinates($address)) {
            throw ValidationException::withMessages(['customer_address_id' => 'Alamat belum memiliki koordinat. Lengkapi alamat dari buku alamat.']);
        }

        $items = $this->cartItems($user);
        if ($items->isEmpty()) {
            throw ValidationException::withMessages(['cart' => 'Keranjang kosong.']);
        }

        $rates = $this->biteship->shippingRates([
            'postal_code' => $address->postal_code,
            'latitude' => $address->latitude,
            'longitude' => $address->longitude,
        ], $this->biteshipItems($items));
        session([
            'checkout.shipping_rates' => $rates,
            'checkout.customer_address_id' => $address->id,
            'checkout.cart_hash' => $this->cartHash($items),
            'checkout.rates_generated_at' => now()->toIso8601String(),
            'checkout.rates_expires_at' => now()->addMinutes($this->shippingRateTtlMinutes())->toIso8601String(),
            'checkout.session_expires_at' => now()->addMinutes($this->checkoutSessionTtlMinutes())->toIso8601String(),
        ]);

        return $rates;
    }

    public function selectShippingRate(string $rateId): array
    {
        $this->forgetExpiredCheckoutSession();

        $rate = collect(session('checkout.shipping_rates', []))->firstWhere('id', $rateId);

        if (! $rate) {
            throw ValidationException::withMessages(['shipping_rate_id' => 'Pilih ulang ongkir.']);
        }

        session(['checkout.shipping_rate_id' => $rateId]);
        session([
            'checkout.selected_rate_binding' => [
                'shipping_rate_id' => $rateId,
                'customer_address_id' => session('checkout.customer_address_id'),
                'cart_hash' => session('checkout.cart_hash'),
                'selected_at' => now()->toIso8601String(),
            ],
        ]);

        return $rate;
    }

    public function applyVoucher(User $user, string $code): array
    {
        $this->forgetExpiredCheckoutSession();

        $items = $this->cartItems($user);
        $voucher = $this->validVoucher($code, (float) $items->sum('subtotal'));
        $discount = $this->discountAmount($voucher, (float) $items->sum('subtotal'));

        session(['checkout.voucher_code' => $voucher->code]);

        return [
            'voucher' => $this->voucherPayload($voucher, $discount),
            'summary' => $this->summary($items, (float) ($this->selectedRate()['price'] ?? 0), $discount),
        ];
    }

    public function removeVoucher(User $user): array
    {
        $this->forgetExpiredCheckoutSession();
        session()->forget('checkout.voucher_code');
        $items = $this->cartItems($user);

        return [
            'voucher' => null,
            'summary' => $this->summary($items, (float) ($this->selectedRate()['price'] ?? 0), 0.0),
        ];
    }

    public function placeOrder(User $user, array $payload): array
    {
        $this->forgetExpiredCheckoutSession();

        $idempotencyKey = (string) $payload['idempotency_key'];
        $existingOrder = Order::query()
            ->with('payment')
            ->where('user_id', $user->id)
            ->where('checkout_idempotency_key', $idempotencyKey)
            ->first();

        if ($existingOrder) {
            $this->assertPaymentMethodUnchanged($existingOrder->payment, $payload['payment_method']);

            return $this->resumeCheckout($existingOrder->payment);
        }

        $this->doku->assertConfigured();
        $expiry = $this->settings->get('payment_expiry_duration', '1440');
        if (! is_string($expiry) || ! preg_match('/^[1-9][0-9]{0,4}$/D', $expiry) || (int) $expiry > 10080) {
            throw ValidationException::withMessages(['payment' => 'Durasi pembayaran tidak valid. Hubungi admin.']);
        }
        $expiryMinutes = (int) $expiry;
        $this->validateSelectedShippingRate($user, (int) $payload['customer_address_id'], (string) $payload['shipping_rate_id']);

        $created = false;
        $payment = DB::transaction(function () use ($user, $payload, $expiryMinutes, &$created): Payment {
            User::query()->whereKey($user->id)->lockForUpdate()->firstOrFail();
            $existing = Order::query()->where('user_id', $user->id)->where('checkout_idempotency_key', $payload['idempotency_key'])->first();
            if ($existing) {
                $payment = $existing->payment()->firstOrFail();
                $this->assertPaymentMethodUnchanged($payment, $payload['payment_method']);

                return $payment;
            }
            $address = $this->ownedAddress($user, (int) $payload['customer_address_id']);
            $rate = $this->rateFromPayload((string) $payload['shipping_rate_id']);
            $items = $this->lockedCartItems($user);

            if ($items->isEmpty()) {
                throw ValidationException::withMessages(['cart' => 'Keranjang kosong.']);
            }

            $subtotal = 0.0;
            foreach ($items as $item) {
                $variant = ProductVariant::query()
                    ->with(['product.primaryImage:id,product_id,image_url', 'product.category:id,name', 'product.flashSale:id,product_id'])
                    ->whereKey($item->product_variant_id)
                    ->lockForUpdate()
                    ->first();
                $product = $variant?->product;
                $available = $variant ? max(0, $variant->stock - $variant->reserved_stock) : 0;

                if (! $variant || ! $product || $product->status !== 'published' || ! $variant->is_active || $available < $item->quantity) {
                    throw ValidationException::withMessages(['cart' => "Stok {$product?->name} tidak mencukupi."]);
                }

                $currentPrice = $variant->effectivePrice();
                if ($currentPrice === null) {
                    throw ValidationException::withMessages(['cart' => "Harga {$product->name} belum tersedia."]);
                }

                if ($this->minorUnits($item->price_snapshot) !== $this->minorUnits($currentPrice)) {
                    $item->forceFill(['price_snapshot' => $currentPrice])->save();

                    throw ValidationException::withMessages(['cart' => "Harga {$product->name} berubah. Tinjau ulang keranjang dan pilih ulang ongkir."]);
                }

                $item->setRelation('variant', $variant);
                $item->setRelation('product', $product);
                $subtotal += (float) $item->price_snapshot * $item->quantity;
            }

            $checkoutItems = $this->checkoutItems($items);
            $this->assertShippingDimensions($checkoutItems);
            if ((string) session('checkout.selected_rate_binding.cart_hash') !== $this->cartHash($checkoutItems)) {
                throw ValidationException::withMessages(['shipping_rate_id' => 'Keranjang berubah. Pilih ulang ongkir.']);
            }

            $voucher = null;
            $discount = 0.0;
            $voucherCode = session('checkout.voucher_code');
            if (is_string($voucherCode)) {
                $voucher = Voucher::query()->where('code', Str::upper(trim($voucherCode)))->lockForUpdate()->first();
                if (! $voucher) {
                    throw ValidationException::withMessages(['voucher_code' => 'Voucher tidak valid untuk order ini.']);
                }
                $this->assertValidVoucher($voucher, $subtotal);
                $discount = $this->discountAmount($voucher, $subtotal);
                $voucher->increment('used_count');
            }

            $serviceFee = (float) ($this->settings->first(['payment_service_fee'], '0') ?: 0);
            $order = Order::query()->create([
                'user_id' => $user->id,
                'customer_address_id' => $address->id,
                'order_number' => $this->orderNumber(),
                'visit_key' => session('analytics.visit'),
                'campaign' => session('analytics.campaign'),
                'checkout_idempotency_key' => $payload['idempotency_key'],
                'customer_name' => $user->name,
                'customer_email' => $user->email,
                'customer_phone' => $address->recipient_phone,
                'subtotal' => $subtotal,
                'discount_amount' => $discount,
                'shipping_cost' => (float) $rate['price'],
                'service_fee' => $serviceFee,
                'grand_total' => round(max(0, $subtotal + (float) $rate['price'] + $serviceFee - $discount), 0, PHP_ROUND_HALF_UP),
                'voucher_id' => $voucher?->id,
                'voucher_code' => $voucher?->code,
                'payment_status' => 'pending',
                'stock_reserved_at' => now(),
                'order_status' => 'pending_payment',
                'shipping_status' => 'not_created',
                'no_return_refund_agreed' => (bool) ($payload['no_return_refund_agreed'] ?? false),
                'no_return_refund_agreed_at' => ! empty($payload['no_return_refund_agreed']) ? now() : null,
                'notes' => $payload['notes'] ?? null,
            ]);

            $order->address()->create([
                'recipient_name' => $address->recipient_name,
                'recipient_phone' => $address->recipient_phone,
                'province' => $address->province,
                'city' => $address->city,
                'district' => $address->district,
                'subdistrict' => $address->subdistrict,
                'postal_code' => $address->postal_code,
                'biteship_area_id' => $address->biteship_area_id,
                'latitude' => $address->latitude,
                'longitude' => $address->longitude,
                'full_address' => $address->full_address,
                'note' => $address->note,
            ]);

            $costs = DB::table('variant_costs')->whereIn('variant_id', $items->pluck('product_variant_id'))->pluck('cost', 'variant_id');
            foreach ($items as $item) {
                $variant = $item->variant;
                $product = $item->product;
                $order->items()->create([
                    'analytics_snapshot' => [
                        'category_id' => $product->category_id, 'category' => $product->category?->name,
                        'regular' => $variant->regular_price, 'sale' => $variant->discountPrice(),
                        'cost' => $costs->get($variant->id), 'flash' => $product->flashSale !== null,
                    ],
                    'product_id' => $product->id,
                    'product_variant_id' => $variant->id,
                    'product_name' => $product->name,
                    'product_sku' => $product->sku,
                    'variant_sku' => $variant->sku,
                    'color_name' => $variant->color_name,
                    'size' => $variant->size,
                    'price' => $item->price_snapshot,
                    'quantity' => $item->quantity,
                    'subtotal' => (float) $item->price_snapshot * $item->quantity,
                    'weight' => $variant->weight * $item->quantity,
                    'length' => $variant->length,
                    'width' => $variant->width,
                    'height' => $variant->height,
                    'product_image_url' => $variant->image_url ?? $product->primaryImage?->image_url,
                ]);
                $variant->increment('reserved_stock', $item->quantity);
            }

            $order->shipment()->create([
                'shipping_provider' => 'biteship',
                'courier_company' => $rate['courier_company'],
                'courier_type' => $rate['courier_type'],
                'courier_service_name' => $rate['courier_service_name'],
                'delivery_type' => 'now',
                'shipping_cost' => $rate['price'],
                'insurance_cost' => 0,
                'estimated_delivery' => $rate['duration'],
                'shipping_status' => 'not_created',
                'raw_rate_response' => $rate['raw'] ?? $rate,
            ]);

            if ((float) $order->grand_total < 1 || (float) $order->grand_total > 999999999999) {
                throw ValidationException::withMessages(['payment' => 'Nominal pembayaran tidak valid.']);
            }
            $payment = $order->payment()->create([
                'payment_provider' => 'doku',
                'payment_method' => $payload['payment_method'],
                'provider_reference' => $order->order_number,
                'create_request_id' => (string) Str::uuid(),
                'gross_amount' => $order->grand_total,
                'currency' => 'IDR',
                'transaction_status' => 'pending',
                'expires_at' => now()->addMinutes($expiryMinutes),
                'raw_response' => ['expiry_minutes' => $expiryMinutes, 'checkout_creation_uncertain' => true],
            ]);
            $created = true;

            return $payment;
        });

        if (! $created) {
            return $this->resumeCheckout($payment);
        }

        try {
            $checkout = $this->doku->createCheckout($payment->order, $payment->create_request_id, $expiryMinutes, $payment->payment_method);
            DB::transaction(function () use ($payment, $checkout): void {
                $order = $payment->order()->lockForUpdate()->firstOrFail();
                $locked = Payment::query()->whereKey($payment->id)->lockForUpdate()->firstOrFail();
                $locked->setRelation('order', $order);
                $locked->update([
                    'checkout_url' => $checkout['checkout_url'],
                    'expires_at' => $checkout['expires_at'],
                    'raw_response' => [...($locked->raw_response ?? []), 'checkout' => $checkout['raw_response'], 'checkout_creation_uncertain' => false],
                ]);
            });
        } catch (\Throwable $exception) {
            if (isset($checkout) || $exception instanceof DokuCheckoutResponseException) {
                if (isset($checkout)) {
                    Log::error('DOKU checkout persistence failed', [
                        'request_id' => $payment->create_request_id,
                        'exception' => $exception::class,
                        'sqlstate' => $exception instanceof QueryException ? ($exception->errorInfo[0] ?? null) : null,
                    ]);
                }
                Payment::query()->whereKey($payment->id)->where('transaction_status', 'pending')->update([
                    'failure_reason' => self::CHECKOUT_PENDING_MESSAGE,
                ]);

                throw ValidationException::withMessages(['payment' => self::CHECKOUT_PENDING_MESSAGE]);
            }

            $rejected = DB::transaction(function () use ($payment, $exception): bool {
                $order = $payment->order()->lockForUpdate()->firstOrFail();
                $payment = Payment::query()->whereKey($payment->id)->lockForUpdate()->firstOrFail();

                if ($order->payment_status !== 'pending') {
                    return false;
                }

                $this->releaseStock->execute($order);
                $this->releaseVoucher->execute($order);
                $order->update(['payment_status' => 'failed', 'order_status' => 'payment_failed', 'cancelled_at' => now()]);
                $payment->update([
                    'transaction_status' => 'failed',
                    'failure_reason' => $exception instanceof ValidationException
                        ? ($exception->errors()['payment'][0] ?? 'Data checkout ditolak DOKU.')
                        : 'DOKU belum dapat membuat pembayaran QRIS. Checkout dibatalkan. Silakan coba lagi.',
                    'raw_response' => [
                        ...($payment->raw_response ?? []),
                        'checkout_creation_uncertain' => ! ($exception instanceof ValidationException),
                        'checkout_rejected' => true,
                        'checkout_error' => ['type' => $exception::class, 'code' => $exception->getCode()],
                    ],
                ]);

                return true;
            });

            if ($exception instanceof ValidationException) {
                if ($rejected) {
                    $exception->response = response()->json(['errors' => $exception->errors(), 'retry_allowed' => true], 422);
                }
                throw $exception;
            }

            $failure = ValidationException::withMessages(['payment' => 'DOKU belum dapat membuat pembayaran QRIS. Checkout dibatalkan. Silakan coba lagi.']);
            if ($rejected) {
                $failure->response = response()->json(['errors' => $failure->errors(), 'retry_allowed' => true], 422);
            }
            throw $failure;
        }

        $cart = Cart::query()->firstWhere('user_id', $user->id);
        $cart?->items()->delete();
        $this->forgetCheckoutSession();
        $payment->refresh();

        return [
            'order_id' => $payment->order_id,
            'payment_id' => $payment->id,
            'redirect_url' => $this->doku->resumableCheckoutUrl($payment),
        ];
    }

    private function assertPaymentMethodUnchanged(?Payment $payment, string $method): void
    {
        if ($payment && $payment->payment_method !== $method && data_get($payment->raw_response, 'checkout_rejected') !== true) {
            throw ValidationException::withMessages(['payment_method' => 'Metode pembayaran pesanan sebelumnya berbeda. Lanjutkan pembayaran melalui detail pesanan.']);
        }
    }

    private function resumeCheckout(?Payment $payment): array
    {
        if (($payment?->transaction_status === 'failed' && data_get($payment->raw_response, 'checkout_rejected') === true)
            || ($payment?->transaction_status === 'expired' && data_get($payment->raw_response, 'checkout_creation_uncertain') === true)) {
            $exception = ValidationException::withMessages(['payment' => $payment->failure_reason ?? 'Pembayaran sudah berakhir atau ditolak. Silakan coba checkout kembali.']);
            $exception->response = response()->json(['errors' => $exception->errors(), 'retry_allowed' => true], 422);
            throw $exception;
        }
        $url = $payment ? $this->doku->resumableCheckoutUrl($payment) : null;
        if ($url === null) {
            if ($payment?->transaction_status === 'pending' && $payment->failure_reason !== null
                && data_get($payment->raw_response, 'checkout_creation_uncertain') === true) {
                throw ValidationException::withMessages(['payment' => self::CHECKOUT_PENDING_MESSAGE]);
            }
            throw ValidationException::withMessages(['checkout' => 'Checkout sebelumnya belum dapat dilanjutkan. Periksa pesanan atau hubungi admin sebelum mencoba lagi.']);
        }

        return ['order_id' => $payment->order_id, 'payment_id' => $payment->id, 'redirect_url' => $url];
    }

    private function cartItems(User $user): Collection
    {
        return $this->checkoutItems($this->cartQuery($user)->get());
    }

    private function checkoutItems(Collection $items): Collection
    {
        return $items->map(function (CartItem $item): array {
            $product = $item->product;
            $variant = $item->variant;
            $availableStock = $variant ? max(0, $variant->stock - $variant->reserved_stock) : 0;

            return [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'product_variant_id' => $item->product_variant_id,
                'title' => $product?->name ?? 'Produk tidak tersedia',
                'sku' => $product?->sku,
                'variant_sku' => $variant?->sku,
                'color' => $variant?->color_name,
                'size' => $variant?->size,
                'image' => $variant?->image_url ?? $product?->primaryImage?->image_url,
                'price' => (float) $item->price_snapshot,
                'quantity' => $item->quantity,
                'weight' => (int) ($variant?->weight ?? 0) * $item->quantity,
                'length' => $variant?->length,
                'width' => $variant?->width,
                'height' => $variant?->height,
                'available_stock' => $availableStock,
                'is_available' => $product?->status === 'published' && (bool) $variant?->is_active && $variant?->effectivePrice() !== null && $availableStock >= $item->quantity,
                'subtotal' => (float) $item->price_snapshot * $item->quantity,
            ];
        });
    }

    private function lockedCartItems(User $user): \Illuminate\Database\Eloquent\Collection
    {
        return $this->cartQuery($user)
            ->lockForUpdate()
            ->get();
    }

    private function cartQuery(User $user): Builder
    {
        return CartItem::query()
            ->with([
                'product.primaryImage:id,product_id,image_url',
                'variant',
            ])
            ->whereHas('cart', fn ($query) => $query->where('user_id', $user->id))
            ->latest('id');
    }

    private function addresses(User $user): array
    {
        return CustomerAddress::query()
            ->where('user_id', $user->id)
            ->orderByDesc('is_default')
            ->latest()
            ->get()
            ->map(fn (CustomerAddress $address): array => [
                'id' => $address->id,
                'label' => $address->label,
                'recipient_name' => $address->recipient_name,
                'recipient_phone' => $address->recipient_phone,
                'province' => $address->province,
                'city' => $address->city,
                'district' => $address->district,
                'subdistrict' => $address->subdistrict,
                'postal_code' => $address->postal_code,
                'biteship_area_id' => $address->biteship_area_id,
                'latitude' => $address->latitude,
                'longitude' => $address->longitude,
                'full_address' => $address->full_address,
                'note' => $address->note,
                'is_default' => $address->is_default,
            ])
            ->values()
            ->all();
    }

    private function biteshipItems(Collection $items): array
    {
        $this->assertShippingDimensions($items);

        return $items->map(fn (array $item): array => array_filter([
            'name' => mb_substr($item['title'], 0, 100),
            'description' => $item['variant_sku'] ?? $item['sku'] ?? $item['title'],
            'value' => (int) round($item['price']),
            'quantity' => $item['quantity'],
            'weight' => intdiv($item['weight'], max(1, (int) $item['quantity'])),
            'length' => $item['length'],
            'width' => $item['width'],
            'height' => $item['height'],
        ], fn ($value): bool => filled($value) || $value === 0))->values()->all();
    }

    private function assertShippingDimensions(Collection $items): void
    {
        foreach ($items as $item) {
            foreach (['weight', 'length', 'width', 'height'] as $field) {
                if ((int) $item[$field] < 1) {
                    throw ValidationException::withMessages([
                        'shipping' => "Ukuran pengiriman {$item['title']} ({$item['variant_sku']}) belum lengkap. Hubungi admin untuk melengkapi berat, panjang, lebar, dan tinggi varian.",
                    ]);
                }
            }
        }
    }

    private function validateSelectedShippingRate(User $user, int $addressId, string $rateId): void
    {
        $this->ownedAddress($user, $addressId);

        $binding = session('checkout.selected_rate_binding');
        $expiresAt = session('checkout.rates_expires_at');

        if (! is_array($binding) || ! is_string($expiresAt)) {
            throw ValidationException::withMessages(['shipping_rate_id' => 'Pilih ulang ongkir.']);
        }

        if (now()->greaterThan(CarbonImmutable::parse($expiresAt))) {
            throw ValidationException::withMessages(['shipping_rate_id' => 'Ongkir sudah kedaluwarsa. Pilih ulang ongkir.']);
        }

        if ((int) ($binding['customer_address_id'] ?? 0) !== $addressId || (string) ($binding['shipping_rate_id'] ?? '') !== $rateId) {
            throw ValidationException::withMessages(['shipping_rate_id' => 'Pilih ulang ongkir untuk alamat ini.']);
        }

        $items = $this->cartItems($user);
        $this->assertShippingDimensions($items);
        if ((string) ($binding['cart_hash'] ?? '') !== $this->cartHash($items)) {
            throw ValidationException::withMessages(['shipping_rate_id' => 'Keranjang berubah. Pilih ulang ongkir.']);
        }

        if (! collect(session('checkout.shipping_rates', []))->firstWhere('id', $rateId)) {
            throw ValidationException::withMessages(['shipping_rate_id' => 'Pilih ulang ongkir.']);
        }

        $this->assertProviderRateStillMatches($user, $addressId, $rateId);
    }

    private function assertProviderRateStillMatches(User $user, int $addressId, string $rateId): void
    {
        $address = $this->ownedAddress($user, $addressId);
        $sessionRate = collect(session('checkout.shipping_rates', []))->firstWhere('id', $rateId);

        if (! $sessionRate) {
            throw ValidationException::withMessages(['shipping_rate_id' => 'Pilih ulang ongkir.']);
        }

        $items = $this->biteshipItems($this->cartItems($user));
        try {
            $freshRate = collect($this->biteship->shippingRates([
                'postal_code' => $address->postal_code,
                'latitude' => $address->latitude,
                'longitude' => $address->longitude,
            ], $items))
                ->firstWhere('id', $rateId);
        } catch (ValidationException $exception) {
            throw ValidationException::withMessages(['shipping_rate_id' => 'Gagal memvalidasi ongkir. Pilih ulang ongkir.']);
        }

        if (! $freshRate || ! $this->shippingRateMatches($sessionRate, $freshRate)) {
            throw ValidationException::withMessages(['shipping_rate_id' => 'Ongkir berubah. Pilih ulang ongkir.']);
        }

        session(['checkout.shipping_rates' => collect(session('checkout.shipping_rates', []))->map(fn (array $rate): array => $rate['id'] === $rateId ? $freshRate : $rate)->values()->all()]);
    }

    private function shippingRateMatches(array $sessionRate, array $freshRate): bool
    {
        foreach (['courier_company', 'courier_type', 'courier_service_name', 'duration'] as $key) {
            if ((string) ($sessionRate[$key] ?? '') !== (string) ($freshRate[$key] ?? '')) {
                return false;
            }
        }

        return (int) round((float) ($sessionRate['price'] ?? 0)) === (int) round((float) ($freshRate['price'] ?? 0));
    }

    private function hasCoordinates(CustomerAddress $address): bool
    {
        return is_numeric($address->latitude) && is_numeric($address->longitude);
    }

    private function minorUnits(string|float|int $amount): int
    {
        return (int) round(((float) $amount) * 100);
    }

    private function forgetExpiredCheckoutSession(): void
    {
        $expiresAt = session('checkout.session_expires_at') ?: session('checkout.rates_expires_at');

        if (is_string($expiresAt) && now()->greaterThan(CarbonImmutable::parse($expiresAt))) {
            $this->forgetCheckoutSession();
        }
    }

    private function forgetCheckoutSession(): void
    {
        session()->forget($this->checkoutSessionKeys());
    }

    private function checkoutSessionKeys(): array
    {
        return [
            'checkout.voucher_code',
            'checkout.shipping_rates',
            'checkout.shipping_rate_id',
            'checkout.customer_address_id',
            'checkout.cart_hash',
            'checkout.rates_generated_at',
            'checkout.rates_expires_at',
            'checkout.session_expires_at',
            'checkout.selected_rate_binding',
        ];
    }

    private function cartHash(Collection $items): string
    {
        $voucherCode = session('checkout.voucher_code');

        return hash('sha256', json_encode([
            'voucher' => is_string($voucherCode) ? Str::upper($voucherCode) : null,
            'items' => $items->sortBy('id')->map(fn (array $item): array => [
                'id' => $item['id'],
                'product_variant_id' => $item['product_variant_id'],
                'quantity' => $item['quantity'],
                'price' => number_format((float) $item['price'], 2, '.', ''),
                'weight' => $item['weight'],
                'length' => $item['length'],
                'width' => $item['width'],
                'height' => $item['height'],
            ])->values()->all(),
        ], JSON_THROW_ON_ERROR));
    }

    private function shippingRateTtlMinutes(): int
    {
        return max(1, (int) config('services.checkout.shipping_rate_ttl_minutes', 15));
    }

    private function checkoutSessionTtlMinutes(): int
    {
        return max($this->shippingRateTtlMinutes(), (int) config('services.checkout.session_ttl_minutes', 30));
    }

    private function summary(Collection $items, float $shipping, float $discount): array
    {
        $subtotal = (float) $items->sum('subtotal');
        $serviceFee = (float) ($this->settings->first(['payment_service_fee'], '0') ?: 0);
        $unrounded = max(0, $subtotal + $shipping + $serviceFee - $discount);
        $total = round($unrounded, 0, PHP_ROUND_HALF_UP);

        return [
            'item_count' => (int) $items->sum('quantity'),
            'subtotal' => $subtotal,
            'shipping' => $shipping,
            'discount' => $discount,
            'service_fee' => $serviceFee,
            'rounding_adjustment' => round($total - $unrounded, 2),
            'total' => $total,
        ];
    }

    private function ownedAddress(User $user, int $addressId): CustomerAddress
    {
        return CustomerAddress::query()
            ->where('user_id', $user->id)
            ->whereKey($addressId)
            ->firstOrFail();
    }

    private function validVoucher(string $code, float $subtotal): Voucher
    {
        $voucher = Voucher::query()->where('code', Str::upper(trim($code)))->first();

        if (! $voucher) {
            throw ValidationException::withMessages(['voucher_code' => 'Voucher tidak valid untuk order ini.']);
        }

        $this->assertValidVoucher($voucher, $subtotal);

        return $voucher;
    }

    private function assertValidVoucher(Voucher $voucher, float $subtotal): void
    {
        if (
            ! $voucher->is_active
            || ($voucher->usage_limit !== null && $voucher->used_count >= $voucher->usage_limit)
            || ($voucher->min_order_amount !== null && $subtotal < (float) $voucher->min_order_amount)
        ) {
            throw ValidationException::withMessages(['voucher_code' => 'Voucher tidak valid untuk order ini.']);
        }
    }

    private function discountAmount(Voucher $voucher, float $subtotal): float
    {
        $discount = $voucher->discount_type === 'percentage'
            ? $subtotal * ((float) $voucher->discount_value / 100)
            : (float) $voucher->discount_value;

        if ($voucher->max_discount !== null) {
            $discount = min($discount, (float) $voucher->max_discount);
        }

        return min($subtotal, $discount);
    }

    private function voucherPayload(Voucher $voucher, float $discount): array
    {
        return [
            'code' => $voucher->code,
            'name' => $voucher->name,
            'discount' => $discount,
        ];
    }

    private function selectedRate(): ?array
    {
        $rateId = session('checkout.shipping_rate_id');

        return is_string($rateId)
            ? collect(session('checkout.shipping_rates', []))->firstWhere('id', $rateId)
            : null;
    }

    private function rateFromPayload(string $rateId): array
    {
        $rate = collect(session('checkout.shipping_rates', []))->firstWhere('id', $rateId);

        if (! $rate) {
            throw ValidationException::withMessages(['shipping_rate_id' => 'Pilih ongkir terlebih dahulu.']);
        }

        return $rate;
    }

    private function orderNumber(): string
    {
        do {
            $number = 'ORD-'.now()->format('Ymd').'-'.Str::upper(Str::random(6));
        } while (Order::query()->where('order_number', $number)->exists());

        return $number;
    }
}
