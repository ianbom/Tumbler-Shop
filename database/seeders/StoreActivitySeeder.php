<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\User;
use App\Services\Settings\SiteSettingService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Random\Engine\Mt19937;
use Random\Randomizer;
use RuntimeException;

class StoreActivitySeeder extends Seeder
{
    use WithoutModelEvents;

    private const DESTINATIONS = [
        ['Jawa Timur', 'Surabaya', 'Sukolilo', '60111', 9000],
        ['Jawa Timur', 'Malang', 'Lowokwaru', '65141', 12000],
        ['Jawa Tengah', 'Semarang', 'Tembalang', '50275', 18000],
        ['DI Yogyakarta', 'Yogyakarta', 'Gondokusuman', '55221', 19000],
        ['Jawa Barat', 'Bandung', 'Coblong', '40132', 22000],
        ['DKI Jakarta', 'Jakarta Selatan', 'Tebet', '12810', 23000],
        ['Bali', 'Denpasar', 'Denpasar Selatan', '80224', 25000],
        ['Sulawesi Selatan', 'Makassar', 'Panakkukang', '90231', 42000],
    ];

    public function run(SiteSettingService $settings): void
    {
        if (! app()->environment('local', 'testing')) {
            throw new RuntimeException('Store activity is restricted to local and testing environments.');
        }

        DB::transaction(function () use ($settings) {
            if (Order::where('source_channel', 'demo')->exists()) {
                $this->command?->info('Demo orders already exist. No data changed.');

                return;
            }

            $variants = ProductVariant::catalogPriced()->where('regular_price', '>', 0)
                ->whereHas('product', fn ($q) => $q->where('status', 'published'))
                ->doesntHave('stockLogs')->with('product.primaryImage')->orderBy('id')->lockForUpdate()->get();
            if ($variants->isEmpty()) {
                throw new RuntimeException('No published, priced SKUs without stock history. Run ProductSeeder on a fresh local catalog first.');
            }

            $now = CarbonImmutable::now()->startOfMinute();
            $random = new Randomizer(new Mt19937(20261216));
            $fee = (float) $settings->get('payment_service_fee', '0');
            $expiry = max(1, (int) $settings->get('payment_expiry_duration', '1440'));
            $customers = [];
            $movements = [];
            $number = 0;
            for ($day = 59; $day >= 0; $day--) {
                $count = $day === 0 ? 6 : $random->getInt(2, 8);
                for ($slot = 0; $slot < $count; $slot++) {
                    $number++;
                    $at = $now->subDays($day)->subMinutes(15 + ($count - 1 - $slot) * $random->getInt(90, 100));
                    if (! $customers || $random->getInt(1, 100) <= 35) {
                        $customers[] = $this->customer(count($customers), $at->subMinutes($random->getInt(5, 2880)));
                        $buyer = array_key_last($customers);
                    } else {
                        $buyer = $random->getInt(0, count($customers) - 1);
                    }
                    [$user, $address, $shipping] = $customers[$buyer];
                    $items = [];
                    $first = $random->getInt(0, $variants->count() - 1);
                    $lines = min($variants->count(), $random->getInt(1, 4) === 1 ? 2 : 1);
                    for ($line = 0; $line < $lines; $line++) {
                        $variant = $variants[($first + $line) % $variants->count()];
                        $product = $variant->product;
                        $qty = $random->getInt(1, 5) === 1 ? 2 : 1;
                        $price = $variant->effectivePrice();
                        $items[] = [
                            'product_id' => $product->id, 'product_variant_id' => $variant->id,
                            'product_name' => $product->name, 'product_sku' => $product->sku, 'variant_sku' => $variant->sku,
                            'color_name' => $variant->color_name, 'size' => $variant->size,
                            'price' => $price, 'quantity' => $qty, 'subtotal' => $qty * $price,
                            'weight' => $variant->weight * $qty, 'length' => $variant->length,
                            'width' => $variant->width, 'height' => $variant->height,
                            'product_image_url' => $variant->image_url ?? $product->primaryImage?->image_url,
                            'created_at' => $at, 'updated_at' => $at,
                        ];
                    }
                    $subtotal = array_sum(array_column($items, 'subtotal'));
                    $expires = $at->addMinutes($expiry);
                    $expired = $day >= 3 && $number % 13 === 0 && $expires->lte($now);
                    $paid = $expired ? null : $at->addSeconds(min($expiry * 60 - 1, $random->getInt(30, 480)));
                    $status = match (true) {
                        $expired => 'payment_expired',
                        $day === 0 => ['ready_to_ship', 'ready_to_ship', 'processing', 'processing', 'paid', 'paid'][$slot],
                        $day === 1 && $slot === 0 => 'shipment_problem',
                        $day === 1 => 'shipped',
                        $day === 2 => 'delivered',
                        default => 'completed',
                    };
                    $shippingStatus = match ($status) {
                        'shipped' => 'in_transit', 'shipment_problem' => 'problem',
                        'completed', 'delivered' => 'delivered', default => 'not_created',
                    };
                    $completed = $status === 'completed' ? $at->addHours(54) : null;
                    $order = Order::create([
                        'source_channel' => 'demo', 'order_number' => 'ORD-'.$at->format('Ymd').'-D'.sprintf('%05d', $number),
                        'checkout_idempotency_key' => Str::uuid()->toString(),
                        'user_id' => $user->id, 'customer_address_id' => $address->id,
                        'customer_name' => $user->name, 'customer_phone' => $user->phone, 'customer_email' => $user->email,
                        'subtotal' => $subtotal, 'shipping_cost' => $shipping, 'service_fee' => $fee,
                        'grand_total' => round($subtotal + $shipping + $fee, 0, PHP_ROUND_HALF_UP),
                        'order_status' => $status, 'shipping_status' => $shippingStatus, 'payment_status' => $expired ? 'expired' : 'paid',
                        'no_return_refund_agreed' => true, 'no_return_refund_agreed_at' => $at,
                        'stock_reserved_at' => $at, 'stock_finalized_at' => $paid, 'stock_released_at' => $expired ? $expires : null,
                        'paid_at' => $paid, 'expired_at' => $expired ? $expires : null, 'completed_at' => $completed,
                        'created_at' => $at, 'updated_at' => $completed ?? $paid ?? $expires,
                    ]);
                    $order->setRelation('user', $user);
                    $order->address()->create($address->only(['recipient_name', 'recipient_phone', 'province', 'city', 'district', 'postal_code', 'full_address']) + ['created_at' => $at, 'updated_at' => $at]);
                    $order->items()->createMany($items);
                    $this->payment($order, $at, $expires);
                    $this->shipment($order, $at, $number);
                    if ($paid) {
                        foreach ($items as $item) {
                            $movements[] = [$item['product_variant_id'], $item['quantity'], $order->id, $paid];
                        }
                    }
                    if ($number % 3 === 0) {
                        $user->wishlists()->firstOrCreate(['product_id' => $items[0]['product_id']], ['created_at' => $at, 'updated_at' => $at]);
                    }
                }
            }

            // Reconstruct earlier balances backwards so the catalog's current stock and reservations stay intact.
            $balances = $variants->pluck('stock', 'id')->all();
            foreach (array_reverse($movements) as [$id, $qty, $orderId, $paid]) {
                $after = $balances[$id];
                $balances[$id] += $qty;
                DB::table('stock_logs')->insert([
                    'product_variant_id' => $id, 'type' => 'order', 'quantity' => -$qty,
                    'stock_before' => $balances[$id], 'stock_after' => $after, 'reference_type' => 'order',
                    'reference_id' => $orderId, 'note' => 'Demo purchase', 'created_at' => $paid, 'updated_at' => $paid,
                ]);
            }
        });
    }

    private function customer(int $index, CarbonImmutable $at): array
    {
        $first = ['Ayu', 'Bima', 'Citra', 'Dimas', 'Eka', 'Farhan', 'Gita', 'Hendra', 'Intan', 'Joko', 'Kirana', 'Lukman', 'Maya', 'Nanda', 'Putri', 'Rizky'];
        $last = ['Wijaya', 'Pratama', 'Santoso', 'Kusuma', 'Saputra', 'Wibowo', 'Nugraha', 'Utama', 'Setiawan', 'Permana', 'Aditya', 'Ramadhan'];
        $name = $first[$index % count($first)].' '.$last[intdiv($index, count($first)) % count($last)];
        $phone = sprintf('08000000%04d', $index + 1);
        $user = User::create([
            'name' => $name, 'phone' => $phone, 'email' => Str::slug($name, '.').'.'.$index.'@demo.example.test',
            'password' => Str::password(40), 'role' => 'customer', 'is_active' => true,
            'email_verified_at' => $at, 'created_at' => $at, 'updated_at' => $at,
        ]);
        [$province, $city, $district, $postal, $shipping] = self::DESTINATIONS[$index % count(self::DESTINATIONS)];
        $address = $user->addresses()->create([
            'recipient_name' => $name, 'recipient_phone' => $phone, 'label' => 'Rumah', 'is_default' => true,
            'province' => $province, 'city' => $city, 'district' => $district, 'postal_code' => $postal,
            'full_address' => 'Jl. Contoh No. '.($index + 1).', '.$district,
            'created_at' => $at, 'updated_at' => $at,
        ]);

        return [$user, $address, $shipping];
    }

    private function payment(Order $order, CarbonImmutable $at, CarbonImmutable $expires): void
    {
        $status = $order->paid_at ? 'success' : 'expired';
        $time = $order->paid_at ?? $expires;
        $payment = $order->payment()->create([
            'payment_provider' => 'doku', 'payment_method' => 'qris', 'provider_reference' => $order->order_number,
            'create_request_id' => Str::uuid()->toString(), 'transaction_status' => $status, 'currency' => 'IDR',
            'gross_amount' => $order->grand_total, 'paid_at' => $order->paid_at, 'expired_at' => $order->expired_at,
            'expires_at' => $expires, 'created_at' => $at, 'updated_at' => $time,
        ]);
        $payment->logs()->create([
            'provider' => 'doku', 'order_id' => $order->id, 'event_type' => 'payment_notification',
            'transaction_status' => strtoupper($status), 'payload' => ['demo' => true, 'order_number' => $order->order_number],
            'processed_at' => $time, 'created_at' => $time, 'updated_at' => $time,
        ]);
        if ($order->paid_at) {
            $order->user->customerNotifications()->create([
                'title' => 'Pembayaran berhasil', 'message' => "Pembayaran order {$order->order_number} berhasil diterima.",
                'type' => 'payment', 'reference_type' => 'order', 'reference_id' => $order->id,
                'created_at' => $time, 'updated_at' => $time,
            ]);
        }
    }

    private function shipment(Order $order, CarbonImmutable $at, int $number): void
    {
        [$courier, $service] = [['jne', 'reg'], ['jnt', 'ez'], ['sicepat', 'reg']][$number % 3];
        $shipped = $order->shipping_status === 'not_created' ? null : $at->addHours(6);
        $delivered = $order->shipping_status === 'delivered' ? $at->addHours(30) : null;
        $updated = $delivered ?? $shipped?->addHours(3) ?? $at;
        $shipment = $order->shipment()->create([
            'shipping_provider' => 'biteship', 'courier_company' => $courier, 'courier_type' => $service,
            'courier_service_name' => strtoupper($courier.' '.$service), 'delivery_type' => 'now',
            'shipping_cost' => $order->shipping_cost, 'estimated_delivery' => '1 - 3 days',
            'shipping_status' => $order->shipping_status, 'shipped_at' => $shipped, 'delivered_at' => $delivered,
            'waybill_id' => $shipped ? 'DEMO'.sprintf('%09d', $number) : null,
            'raw_order_response' => $shipped ? ['demo' => true, 'status' => $order->shipping_status === 'problem' ? 'on_hold' : $order->shipping_status] : null,
            'created_at' => $at, 'updated_at' => $updated,
        ]);
        if ($shipped) {
            $events = ['confirmed' => $at->addHours(4), 'picked' => $shipped, 'in_transit' => $shipped->addHours(2), $order->shipping_status => $updated];
            foreach ($events as $status => $time) {
                $shipment->trackings()->create([
                    'status' => $status, 'description' => Str::headline($status), 'happened_at' => $time,
                    'created_at' => $time, 'updated_at' => $time,
                ]);
            }
            $order->user->customerNotifications()->create([
                'title' => 'Status pengiriman', 'message' => "Pengiriman {$order->order_number}: ".Str::headline($order->shipping_status).'.',
                'type' => 'shipping', 'reference_type' => 'order', 'reference_id' => $order->id,
                'is_read' => (bool) $order->completed_at, 'read_at' => $order->completed_at,
                'created_at' => $updated, 'updated_at' => $order->completed_at ?? $updated,
            ]);
            if (! $order->completed_at) {
                $order->update(['updated_at' => $updated]);
            }
        }
    }
}
