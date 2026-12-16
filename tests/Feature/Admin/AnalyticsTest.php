<?php

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

it('protects reports, exports and cost inputs and validates periods', function () {
    $this->get('/admin/analytics')->assertRedirect(route('login'));
    foreach ([['customer', true], ['admin', false]] as [$role,$active]) {
        $this->actingAs(User::factory()->create(['role' => $role, 'is_active' => $active]));
        $this->get('/admin/analytics?export=1')->assertForbidden();
        $this->post('/admin/analytics/costs')->assertForbidden();
    }
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $this->travelTo(now()->setDate(2026, 12, 16));
    $this->getJson('/admin/analytics?period=Custom&from=2026-02-15&to=2026-01-01&tab=bogus')->assertUnprocessable()->assertJsonValidationErrors(['tab', 'to']);
    $this->postJson('/admin/analytics/costs', ['type' => 'sku', 'sku' => 999, 'amount' => -1])->assertUnprocessable();
    $this->get('/admin/analytics')->assertInertia(fn (Assert $page) => $page->where('panels.0.rows.1.value', 0)->has('panels.1.rows', 30));
});

it('reports distinct paid orders in WIB, isolates demo, and keeps line filters and CSV consistent', function () {
    $this->travelTo(now()->setDate(2026, 12, 16)->setTime(15, 0));
    $user = User::factory()->create();
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $product = Product::create(['name' => 'Travel', 'slug' => 'travel', 'status' => 'published']);
    $sku = $product->variants()->create(['sku' => 'SKU-1', 'size' => '750', 'color_name' => 'Blue', 'stock' => 3, 'regular_price' => 100, 'is_active' => true]);
    foreach (['live', 'demo', 'live', 'live'] as $i => $source) {
        $order = Order::create(['user_id' => $user->id, 'customer_name' => 'Buyer', 'customer_email' => 'buyer@example.test', 'customer_phone' => '000', 'order_number' => 'TEST-'.$i,
            'source_channel' => $source, 'subtotal' => 300, 'discount_amount' => 30, 'grand_total' => 280, 'payment_status' => $i === 3 ? 'expired' : 'paid',
            'paid_at' => $i === 3 ? null : '2026-12-15 '.($i === 2 ? '16:59:59' : '17:00:00'), 'campaign' => 'launch']);
        foreach (['Blue', 'Red'] as $j => $color) {
            $order->items()->create(['product_id' => $product->id, 'product_name' => '=Travel', 'product_variant_id' => $j ? null : $sku->id, 'variant_sku' => 'SKU-'.($j + 1),
                'color_name' => $color, 'size' => '750', 'quantity' => $j + 1, 'price' => 100, 'subtotal' => 100 * ($j + 1), 'analytics_snapshot' => ['cost' => 40, 'category' => 'Historical']]);
        }
    }
    $url = '/admin/analytics?period=Today';
    $this->get($url)->assertInertia(fn (Assert $page) => $page->component('admin/analytics/index')
        ->where('filters.source', 'Live')->where('panels.0.rows.0.value', 280)->where('panels.0.rows.0.previous', 280)
        ->where('panels.0.rows.1.value', 1)->where('panels.0.rows.2.value', 3)->has('panels.1.rows', 1)
        ->where('panels.2.rows.0.category', 'Historical')->where('panels.2.rows.0.profit', 150));
    $this->get($url.'&source=All&color=Blue')->assertInertia(fn (Assert $page) => $page->where('panels.0.rows.2.value', 2)->where('panels.2.rows.0.sales', 200));
    $csv = $this->get($url.'&tab=Products&color=Blue&export=1')->assertDownload('analytics-Products.csv')->streamedContent();
    expect($csv)->toContain("'=Travel")->not->toContain('buyer@example.test');
    $this->post('/admin/analytics/costs', ['type' => 'sku', 'sku' => $sku->id, 'amount' => 70])->assertSessionHasNoErrors();
    $this->post('/admin/analytics/costs', ['type' => 'ad', 'campaign' => 'Launch', 'day' => '2026-12-16', 'amount' => 100])->assertSessionHasNoErrors();
    $this->assertDatabaseHas('variant_costs', ['variant_id' => $sku->id, 'cost' => 70]);
    $this->get($url.'&tab=Marketing')->assertInertia(fn (Assert $page) => $page
        ->where('panels', function ($panels) {
            $campaign = $panels->firstWhere('title', 'Advertising return')['rows'][0];

            return $campaign['orders'] === 1 && $campaign['roi'] === 50 && $campaign['roas'] === 2.7;
        }));
    foreach (['Sales', 'Products', 'Variants', 'Geography', 'Inventory', 'Marketing', 'Operations', 'Customers'] as $tab) {
        $this->get($url.'&tab='.$tab)->assertOk()->assertInertia(fn (Assert $page) => $page->where('filters.tab', $tab)->has('panels.2'));
    }
});

it('records storefront intent without a raw session id, skips prefetch and honors DNT', function () {
    $this->get('/list?search=tumbler&utm_campaign=Launch')->assertOk();
    $this->assertDatabaseHas('store_events', ['term' => 'tumbler', 'results' => 0]);
    expect(session('analytics.campaign'))->toBe('launch')->and(session('analytics.visit'))->not->toBe(session()->getId());
    $this->get('/list?search=secret@example.test')->assertOk();
    $this->get('/list', ['Purpose' => 'prefetch'])->assertOk();
    $this->get('/list', ['DNT' => '1'])->assertOk();
    expect(DB::table('store_events')->count())->toBe(2);
    $this->assertDatabaseMissing('store_events', ['term' => 'secret@example.test']);
});
