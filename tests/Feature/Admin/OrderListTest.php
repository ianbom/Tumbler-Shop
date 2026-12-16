<?php

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('only active admins can read orders and export reports', function () {
    $this->get('/admin/orders')->assertRedirect(route('login'));
    foreach ([['customer', true], ['admin', false]] as [$role, $active]) {
        $this->actingAs(User::factory()->create(['role' => $role, 'is_active' => $active]));
        $this->get('/admin/orders')->assertForbidden();
        $this->get('/admin/orders?export=1')->assertForbidden();
    }
});

test('orders use historical items, server filters and actual totals', function () {
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $this->get('/admin/orders')->assertInertia(fn (Assert $page) => $page->component('admin/orders/index')->has('orders.data', 0)->where('stats.0.count', 0));
    $customer = User::factory()->create();
    $order = Order::create([
        'user_id' => $customer->id, 'order_number' => 'ORD-123',
        'customer_name' => 'Ayu', 'customer_email' => $customer->email, 'customer_phone' => '081234567890',
        'subtotal' => 300000, 'grand_total' => 310000, 'shipping_cost' => 10000,
        'payment_status' => 'paid', 'order_status' => 'completed', 'shipping_status' => 'delivered',
    ]);
    foreach (['Travel' => 1, 'Harian' => 2] as $name => $qty) {
        $order->items()->create(['product_name' => $name, 'quantity' => $qty, 'price' => 100000, 'subtotal' => 100000 * $qty]);
    }
    foreach (range(1, 5) as $i) {
        $copy = $order->replicate()->fill(['order_number' => 'ORD-0'.$i, 'order_status' => 'pending_payment', 'payment_status' => 'pending']);
        $copy->created_at = now()->subDays(8);
        $copy->save();
    }
    $this->get('/admin/orders?per_page=5&page=2')->assertInertia(fn (Assert $page) => $page->has('orders.data', 1)
        ->where('orders.total', 6)->where('stats.0.count', 1)->where('stats.0.change', -80)->where('stats.2.count', 1));
    $this->get('/admin/orders?search=Harian&status=completed&payment=Paid&sort=amount&period=Month')
        ->assertInertia(fn (Assert $page) => $page->where('orders.total', 1)->where('orders.data.0.id', 'ORD-123')
            ->where('orders.data.0.price', 310000)->where('orders.data.0.amount', 3)->where('orders.data.0.product', 'Travel +1')
            ->where('orders.data.0.status', 'Completed')->where('stats.1.count', 5)->missing('orders.data.0.customer_email'));
    $this->get('/admin/orders?status=pending_payment&sort=product')->assertInertia(fn (Assert $page) => $page->where('orders.total', 5));
    $this->get('/admin/orders?payment=Unpaid')->assertInertia(fn (Assert $page) => $page
        ->where('orders.total', 6)->missing('filters.payment')->where('orders.data.0.date', $order->created_at->format('d M Y')));
    $this->getJson('/admin/orders?status=Unpaid')->assertUnprocessable();
    $this->get(route('admin.orders.show', $order))->assertInertia(fn (Assert $page) => $page->component('admin/orders/show')
        ->where('order.order_number', 'ORD-123')
        ->where('order.created_at', $order->created_at->toISOString())
        ->where('order.cancelled_at', null)->has('order.items', 2)->missing('order.shipment.raw_order_response'));
    $order->update(['order_status' => 'shipment_problem', 'shipping_status' => 'cancelled']);
    $this->get('/admin/orders?status=shipment_problem')->assertInertia(fn (Assert $page) => $page
        ->where('orders.total', 1)->where('orders.data.0.status', 'Shipment Problem')->has('orderStatuses'));
    $shipment = $order->shipment()->create([
        'courier_company' => 'Test', 'courier_type' => 'Express', 'shipping_status' => 'cancelled',
        'shipped_at' => now()->subHours(2)->startOfSecond(), 'cancelled_at' => now()->startOfSecond(),
    ]);
    $this->get(route('admin.orders.show', $order))->assertInertia(fn (Assert $page) => $page
        ->where('order.shipping_status', 'cancelled')
        ->where('order.shipped_at', $shipment->shipped_at->toISOString())
        ->where('order.shipment_cancelled_at', $shipment->cancelled_at->toISOString())
        ->where('order.cancelled_at', null)->where('order.completed_at', null)->where('order.delivered_at', null)
        ->missing('order.shipment'));
    $csv = $this->get('/admin/orders?export=1&ids[]='.$order->id)->assertDownload('orders.csv')->streamedContent();
    expect($csv)->toContain('ORD-123')->not->toContain('ORD-01');
    $this->getJson('/admin/orders?sort=unknown&per_page=500')->assertUnprocessable();
});
