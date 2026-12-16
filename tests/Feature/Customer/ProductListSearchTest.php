<?php

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('searches all products even when a collection is present in the query', function () {
    Product::query()->create([
        'name' => 'Enduro Helmet',
        'slug' => 'enduro-helmet',
        'status' => 'published',
    ]);

    Product::query()->create([
        'name' => 'Trail Running Glasses',
        'slug' => 'trail-running-glasses',
        'status' => 'published',
    ]);

    $this->get(route('list', [
        'collection' => 'enduro',
        'search' => 'Trail Running',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/products/list-product')
            ->missing('filters.collection')
            ->missing('options.collections')
            ->has('products.data', 1)
            ->where('products.data.0.title', 'Trail Running Glasses'));
});
