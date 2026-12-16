<?php

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('lists individual SKUs with stock and prices and excludes deleted catalog entries', function () {
    $url = route('admin.product-variants.index');
    $this->get($url)->assertRedirect(route('login'));
    $this->actingAs(User::factory()->create(['role' => 'customer', 'is_active' => true]))->get($url)->assertForbidden();
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $product = Product::create(['name' => 'Bottle', 'slug' => 'bottle', 'sku' => 'BTL', 'status' => 'published']);
    $product->variants()->create(['sku' => 'BLUE', 'size' => '500', 'color_name' => 'Ocean', 'stock' => 7, 'reserved_stock' => 2, 'is_active' => true, 'regular_price' => 99000, 'sale_price' => 89000]);
    $product->variants()->create(['sku' => 'RED', 'size' => '1000', 'stock' => 6, 'is_active' => true]);
    $product->variants()->create(['sku' => 'GRAY', 'stock' => 4, 'is_active' => false]);
    $product->variants()->create(['sku' => 'OLD', 'stock' => 5])->delete();
    $removed = Product::create(['name' => 'Old', 'slug' => 'old', 'status' => 'draft']);
    $removed->variants()->create(['sku' => 'HIDDEN', 'stock' => 10, 'is_active' => true]);
    $removed->delete();

    $this->get($url.'?search=BTL&status=active&sort=capacity&direction=asc&per_page=5')
        ->assertInertia(fn (Assert $page) => $page->component('admin/product-variants/index')
            ->where('stats.total', 3)->where('stats.active', 2)->where('stats.stock', 17)
            ->where('stats.reserved', 2)->where('stats.available', 11)->where('stats.low_stock', 1)
            ->where('variants.per_page', 5)->has('variants.data', 2)
            ->where('variants.data.0.sku', 'BLUE')->where('variants.data.0.available_stock', 5)
            ->where('variants.data.0.price', 89000));
    foreach (['low_stock' => 'BLUE', 'in_stock' => 'RED', 'sold_out' => 'GRAY'] as $filter => $sku) {
        $this->get($url.'?availability='.$filter)->assertInertia(fn (Assert $page) => $page
            ->has('variants.data', 1)->where('variants.data.0.sku', $sku));
    }
    $this->get($url.'?search=Ocean&status=inactive')->assertInertia(fn (Assert $page) => $page->has('variants.data', 0));
});

it('shows physical and reserved stock totals across all product variants', function (array $variants, int $stock, int $reservedStock) {
    $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
    $product = Product::query()->create([
        'name' => 'Stock totals product',
        'slug' => 'stock-totals-product',
        'status' => 'draft',
    ]);

    foreach ($variants as $index => $variant) {
        $product->variants()->create(['sku' => 'STOCK-TOTALS-'.$index, ...$variant]);
    }

    $this->actingAs($admin)
        ->get(route('admin.products.index'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/index')
            ->has('products.data', 1)
            ->where('products.data.0.id', $product->id)
            ->where('products.data.0.total_stock', $stock)
            ->where('products.data.0.total_reserved_stock', $reservedStock));
})->with([
    'active and inactive variants' => [[
        ['stock' => 10, 'reserved_stock' => 2, 'is_active' => true],
        ['stock' => 5, 'reserved_stock' => 1, 'is_active' => false],
    ], 15, 3],
    'no reservations' => [[['stock' => 8, 'reserved_stock' => 0]], 8, 0],
    'no variants' => [[], 0, 0],
]);

it('separates publication from available stock and filters the sum across active variants', function () {
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $product = Product::create(['name' => 'Bottle', 'slug' => 'bottle', 'sku' => 'K-1', 'status' => 'draft']);
    $product->variants()->create(['sku' => 'RED-1', 'stock' => 6, 'reserved_stock' => 1, 'is_active' => true, 'regular_price' => 120000]);
    $product->variants()->create(['sku' => 'BLUE-1', 'stock' => 8, 'is_active' => false]);
    $this->get('/admin/products?availability=low_stock&search=RED-1')->assertInertia(fn (Assert $page) => $page
        ->where('products.data.0.available_stock', 5)
        ->where('products.data.0.status', 'draft')
        ->where('stats.stock', 5)->where('stats.variants', 2)->where('stats.active', 1));
    $product->variants()->create(['sku' => 'WHITE-1', 'stock' => 1, 'is_active' => true]);
    $this->get('/admin/products?availability=low_stock')->assertInertia(fn (Assert $page) => $page->has('products.data', 0));
    $this->get('/admin/products?availability=in_stock')->assertInertia(fn (Assert $page) => $page->where('products.data.0.available_stock', 6));
    $this->get('/admin/products/create')->assertInertia(fn (Assert $page) => $page->component('admin/products/create')->has('options.categories'));
    $this->get(route('admin.products.edit', $product))->assertInertia(fn (Assert $page) => $page->component('admin/products/edit')->has('product.variants', 3));
    $this->get(route('admin.products.show', $product))->assertInertia(fn (Assert $page) => $page->component('admin/products/show')->where('product.sku', 'K-1'));
    $this->post('/admin/products/bulk', ['ids' => [$product->id], 'action' => 'delete'])->assertSessionHasNoErrors();
    expect($product->refresh()->status)->toBe('archived');
});

it('counts paid units and archives products with orders during a bulk delete', function () {
    $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
    $this->actingAs($admin);
    $sold = Product::create(['name' => 'Sold', 'slug' => 'sold', 'status' => 'published']);
    $unused = Product::create(['name' => 'Unused', 'slug' => 'unused', 'status' => 'draft']);
    foreach (['paid', 'pending'] as $status) {
        $order = Order::create([
            'user_id' => $admin->id, 'order_number' => 'TEST-'.$status, 'payment_status' => $status,
            'customer_name' => $admin->name, 'customer_email' => $admin->email, 'customer_phone' => '080000000',
        ]);
        $order->items()->create(['product_id' => $sold->id, 'product_name' => $sold->name, 'price' => 100, 'quantity' => 3, 'subtotal' => 300]);
    }
    $this->get('/admin/products?availability=sold_out')->assertInertia(fn (Assert $page) => $page
        ->where('stats.sales', 3)->where('stats.paidOrders', 1)->has('products.data', 2));
    $this->post('/admin/products/bulk', ['ids' => [$unused->id, 99999], 'action' => 'delete'])->assertSessionHasErrors('ids');
    $this->assertNotSoftDeleted($unused);
    $this->post('/admin/products/bulk', ['ids' => [$unused->id], 'action' => 'archive'])->assertSessionHasNoErrors();
    expect($unused->refresh()->status)->toBe('archived');
    $this->post('/admin/products/bulk', ['ids' => [$unused->id, $sold->id], 'action' => 'delete'])->assertSessionHasNoErrors();
    $this->assertSoftDeleted($unused);
    expect($sold->refresh()->status)->toBe('archived')
        ->and($sold->orderItems()->count())->toBe(2);
});
