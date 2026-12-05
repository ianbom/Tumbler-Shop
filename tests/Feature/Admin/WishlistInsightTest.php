<?php

use App\Models\Product;
use App\Models\User;
use App\Models\Wishlist;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('shows only products appearing on a wishlist', function () {
    $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
    $customer = User::factory()->create();
    $saved = Product::create(['name' => 'Tumbler Harian', 'slug' => 'tumbler-harian']);
    Product::create(['name' => 'Tumbler Travel', 'slug' => 'tumbler-travel']);

    $this->actingAs($admin)
        ->get(route('admin.wishlists.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('products.data', 0));

    Wishlist::create(['user_id' => $customer->id, 'product_id' => $saved->id]);

    $this->get(route('admin.wishlists.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/wishlists/index')
            ->has('products.data', 1)
            ->where('products.data.0.id', $saved->id)
            ->where('products.data.0.wishlists_count', 1));
});
