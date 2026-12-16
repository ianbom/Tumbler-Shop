<?php

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('updates a product without collection data', function () {
    $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);

    $product = Product::query()->create([
        'name' => 'Original Name',
        'slug' => 'original-slug',
        'sku' => 'ORIG-001',
        'status' => 'draft',
    ]);

    $payload = [
        'name' => 'Updated Name',
        'slug' => 'updated-slug',
        'sku' => 'UPD-001',
        'status' => 'draft',
    ];

    $this->actingAs($admin)
        ->put(route('admin.products.update', $product), $payload)
        ->assertSessionHasNoErrors()
        ->assertRedirect();

    $this->assertDatabaseHas('products', ['id' => $product->id, ...$payload]);
});
