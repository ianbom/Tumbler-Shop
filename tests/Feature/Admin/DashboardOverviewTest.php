<?php

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('restricts dashboard data to active admins', function () {
    $this->get('/admin/dashboard')->assertRedirect(route('login'));
    foreach ([['customer', true], ['admin', false]] as [$role, $active]) {
        $this->actingAs(User::factory()->create(['role' => $role, 'is_active' => $active]))
            ->get('/admin/dashboard')->assertForbidden();
    }
});

it('reports orders by creation date and sales by payment date without counting unpaid items', function () {
    $this->travelTo(now()->setDate(2026, 12, 16)->setTime(12, 0));
    $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
    $this->actingAs($admin);
    $product = Product::create(['name' => 'Travel', 'slug' => 'travel', 'status' => 'published']);
    $variant = $product->variants()->create(['sku' => 'TR-500', 'stock' => 7, 'reserved_stock' => 2, 'is_active' => true]);
    $product->variants()->create(['sku' => 'INACTIVE', 'stock' => 1, 'is_active' => false]);
    $product->variants()->create(['sku' => 'HIGH', 'stock' => 6, 'is_active' => true]);
    $product->variants()->create(['sku' => 'EMPTY', 'stock' => 0, 'is_active' => true]);
    foreach (['paid', 'paid', 'pending', 'refunded'] as $i => $payment) {
        $order = Order::create([
            'user_id' => $admin->id, 'order_number' => 'TEST-'.$i, 'payment_status' => $payment,
            'customer_name' => $admin->name, 'customer_email' => $admin->email, 'customer_phone' => '080000000',
            'grand_total' => 100000 + $i * 50000, 'paid_at' => $i === 0 ? today() : today()->endOfDay(),
            'order_status' => $i === 1 ? 'shipment_problem' : 'pending_payment',
            'shipping_status' => $i === 1 ? 'problem' : 'not_created',
        ]);
        if ($i === 0) {
            $order->forceFill(['created_at' => today()->subDays(40)])->save();
        }
        $order->items()->create([
            'product_id' => $product->id, 'product_variant_id' => $variant->id, 'product_name' => 'Snapshot '.$i,
            'variant_sku' => $variant->sku, 'size' => '500', 'color_name' => 'Blue', 'quantity' => $i + 1, 'price' => 60000, 'subtotal' => 60000 * ($i + 1),
        ]);
    }

    $this->get('/admin/dashboard?date_from=2026-12-16&date_to=2026-12-16')
        ->assertInertia(fn (Assert $page) => $page->component('admin/dashboard')
            ->where('totalOrders', 3)->where('revenue', 250000)->where('average', 125000)->where('sold', 3)
            ->has('series', 1)->where('series.0.orders', 3)->where('series.0.revenue', 250000)
            ->where('statuses.shipment_problem', 1)->has('recent', 3)->where('recent.0.number', 'TEST-3')
            ->missing('recent.0.customer_email')->missing('issues')->where('recent.2.status', 'shipment_problem')
            ->has('best', 1)->where('best.0.name', 'Snapshot 1')->where('best.0.variant', '500 mL · Blue')->where('best.0.units', 3)->where('best.0.revenue', 180000)
            ->has('lowStock', 2)->where('lowStock.0.stock', 0)->where('lowStock.1.stock', 5));
    $this->get('/admin/dashboard')->assertInertia(fn (Assert $page) => $page
        ->where('range', [null, '2026-12-16'])->has('series', 41)
        ->where('series.0.orders', 1)->where('series.39.orders', 0)->where('series.40.orders', 3)
        ->where('totalOrders', 4)->where('series.40.revenue', 250000));
    $this->get('/admin/dashboard?date_from=2026-11-01&date_to=2026-11-03')
        ->assertInertia(fn (Assert $page) => $page->where('average', 0)->where('sold', 0)
            ->has('series', 0)->has('recent', 0)->has('best', 0)->has('lowStock', 2));
});

it('limits the ranking and recent orders without truncating dashboard totals', function () {
    $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
    foreach (range(1, 6) as $quantity) {
        $order = Order::create([
            'user_id' => $admin->id, 'order_number' => 'PAID-'.$quantity, 'payment_status' => 'paid',
            'customer_name' => $admin->name, 'customer_email' => $admin->email, 'customer_phone' => '080000000',
            'grand_total' => $quantity * 10000, 'paid_at' => now(),
        ]);
        $order->items()->create([
            'product_name' => 'Historical product', 'variant_sku' => 'SKU-'.$quantity,
            'price' => 10000, 'quantity' => $quantity, 'subtotal' => $quantity * 10000,
        ]);
    }
    $this->actingAs($admin)->get('/admin/dashboard')->assertInertia(fn (Assert $page) => $page
        ->has('recent', 5)->has('best', 5)->where('best.0.variant', '')->where('best.4.units', 2)
        ->where('totalOrders', 6)->where('sold', 21)->where('revenue', 210000)
        ->where('series', fn ($series) => $series->sum('revenue') === 210000 && $series->sum('orders') === 6));
});

it('rejects invalid dashboard dates', function () {
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $this->getJson('/admin/dashboard?date_from=invalid')->assertUnprocessable()->assertJsonValidationErrors(['date_from', 'date_to']);
    $this->getJson('/admin/dashboard?date_from=2025-02-01&date_to=2025-01-01')->assertUnprocessable()->assertJsonValidationErrors('date_to');
    $this->getJson('/admin/dashboard?date_from=2025-02-01&date_to='.today()->addDay()->toDateString())->assertUnprocessable()->assertJsonValidationErrors('date_to');
});
