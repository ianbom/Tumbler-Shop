<?php

use App\Models\User;
use App\Models\Voucher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('protects voucher management and validates normalized codes and percentages', function () {
    $url = route('admin.vouchers.index');
    $this->get($url)->assertRedirect(route('login'));
    foreach ([['customer', true], ['admin', false]] as [$role, $active]) {
        $this->actingAs(User::factory()->create(['role' => $role, 'is_active' => $active]))->get($url)->assertForbidden();
        $this->post($url)->assertForbidden();
    }

    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $payload = ['code' => ' save ', 'name' => 'Holiday', 'discount_type' => 'percentage', 'discount_value' => '12.50'];
    $this->post($url, $payload)->assertSessionHasNoErrors()->assertRedirect($url);
    $voucher = Voucher::sole();
    expect($voucher->code)->toBe('SAVE');
    $this->post($url, [...$payload, 'discount_value' => 101, 'usage_limit' => 0])
        ->assertSessionHasErrors(['code', 'discount_value', 'usage_limit']);
    $voucher->update(['used_count' => 2]);
    $this->put(route('admin.vouchers.update', $voucher), [...$payload, 'is_active' => '0', 'used_count' => 0])
        ->assertSessionHasNoErrors()->assertRedirect($url);
    expect($voucher->refresh()->is_active)->toBeFalse()->and($voucher->used_count)->toBe(2);
});

it('filters and sorts voucher rows independently of the catalog totals', function () {
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $url = route('admin.vouchers.index');
    $this->get($url)->assertInertia(fn (Assert $page) => $page->component('admin/vouchers/index')
        ->where('stats.total', 0)->has('vouchers.data', 0));
    foreach (['SAVE20', 'SAVE10', 'OTHER'] as $code) {
        Voucher::create(['name' => 'Holiday', 'code' => $code, 'discount_type' => $code === 'OTHER' ? 'fixed' : 'percentage',
            'discount_value' => 10, 'used_count' => 1, 'is_active' => $code !== 'OTHER']);
    }
    $this->get($url.'?search=SAVE&availability=active&discount_type=percentage&sort=code&direction=asc&per_page=5')
        ->assertInertia(fn (Assert $page) => $page->where('stats.total', 3)->where('stats.active', 2)
            ->where('stats.fixed_count', 1)->where('stats.uses', 3)->where('vouchers.per_page', 5)
            ->has('vouchers.data', 2)->where('vouchers.data.0.code', 'SAVE10'));
    $this->get($url.'?availability=inactive')->assertInertia(fn (Assert $page) => $page
        ->has('vouchers.data', 1)->where('vouchers.data.0.code', 'OTHER'));
});
