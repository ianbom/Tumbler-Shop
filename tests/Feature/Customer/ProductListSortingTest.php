<?php

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('sorts the catalog with stable ties and discounted prices', function (array $query, array $expected) {
    $products = collect([
        ['name' => 'Bravo', 'regular_price' => 300000, 'sale_price' => 50000, 'created_at' => '2024-01-01'],
        ['name' => 'Alpha', 'regular_price' => 100000, 'created_at' => '2025-01-01'],
        ['name' => 'Charlie', 'regular_price' => 200000, 'created_at' => '2026-01-01'],
        ['name' => 'Alpha', 'regular_price' => 100000, 'created_at' => '2025-01-01'],
    ])->map(function (array $attributes, int $index) {
        $prices = array_intersect_key($attributes, array_flip(['regular_price', 'sale_price']));
        $product = Product::query()->forceCreate([
            ...array_diff_key($attributes, $prices),
            'slug' => "sorting-product-{$index}",
            'status' => 'published',
            'is_featured' => $index === 0,
            'is_new_arrival' => $index === 0,
        ]);
        $product->variants()->create(['sku' => "SORTING-{$index}", ...$prices]);

        return $product;
    });

    $this->get(route('list', $query))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/products/list-product')
            ->has('options.sorts', 8)
            ->where('filters.sort', $query['sort'] ?? 'latest')
            ->where('filters.order', $query['order'] ?? 'desc')
            ->where('products.data', fn ($data) => collect($data)->pluck('id')->all() === collect($expected)->map(fn ($index) => $products[$index]->id)->all()));
})->with([
    'default newest first' => [[], [2, 3, 1, 0]],
    'name ascending' => [['sort' => 'name', 'order' => 'asc'], [1, 3, 0, 2]],
    'name descending' => [['sort' => 'name', 'order' => 'desc'], [2, 0, 3, 1]],
    'price ascending' => [['sort' => 'price', 'order' => 'asc'], [0, 1, 3, 2]],
    'price descending' => [['sort' => 'price', 'order' => 'desc'], [2, 3, 1, 0]],
    'newest first' => [['sort' => 'latest', 'order' => 'desc'], [2, 3, 1, 0]],
    'oldest first' => [['sort' => 'latest', 'order' => 'asc'], [0, 1, 3, 2]],
]);

it('falls back to newest first for invalid sorting parameters', function () {
    $this->get(route('list', ['sort' => 'invalid', 'order' => 'invalid']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.sort', 'latest')
            ->where('filters.order', 'desc'));
});

it('sorts filtered products before pagination and preserves query parameters', function () {
    foreach (range(1, 10) as $index) {
        $product = Product::query()->create([
            'name' => sprintf('Matching %02d', $index),
            'slug' => "matching-{$index}",
            'status' => 'published',
        ]);
        $product->variants()->create(['sku' => "MATCHING-{$index}", 'regular_price' => $index * 10000]);
    }
    Product::query()->create([
        'name' => 'Excluded',
        'slug' => 'excluded',
        'status' => 'published',
    ]);

    $this->get(route('list', [
        'search' => 'Matching', 'sort' => 'price', 'order' => 'desc', 'per_page' => 8, 'page' => 2,
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.search', 'Matching')
            ->where('products.current_page', 2)
            ->where('products.total', 10)
            ->has('products.data', 2)
            ->where('products.data.0.title', 'Matching 02')
            ->where('products.data.1.title', 'Matching 01')
            ->where('products.first_page_url', fn ($url) => str_contains($url, 'sort=price') && str_contains($url, 'order=desc') && str_contains($url, 'search=Matching')));
});

it('filters inclusive effective prices and counts availability across the filtered catalog', function () {
    foreach (range(1, 14) as $index) {
        $product = Product::query()->create([
            'name' => "Gear {$index}",
            'slug' => "gear-{$index}",
            'status' => 'published',
        ]);

        $product->variants()->create([
            'sku' => "GEAR-{$index}",
            'regular_price' => 300000,
            'sale_price' => $index < 14 ? 100000 : null,
            'stock' => 3,
            'reserved_stock' => $index === 1 ? 3 : 0,
            'is_active' => $index !== 2,
        ]);
    }

    $range = ['min_price' => 100000, 'max_price' => 100000];

    $this->get(route('list', [...$range, 'availability' => 'promo', 'per_page' => 11, 'page' => 2]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.min_price', 100000)
            ->where('filters.max_price', 100000)
            ->where('availabilityCounts.all', 12)
            ->where('availabilityCounts.in_stock', 11)
            ->where('availabilityCounts.promo', 12)
            ->where('products.total', 12)
            ->where('products.current_page', 2)
            ->has('products.data', 1)
            ->where('products.prev_page_url', fn ($url) => str_contains($url, 'min_price=100000') && str_contains($url, 'availability=promo')));

    $this->get(route('list', [...$range, 'availability' => 'in_stock']))
        ->assertInertia(fn (Assert $page) => $page->where('products.total', 11));
});

it('rejects malformed or inverted price bounds', function (array $query, string $field) {
    $this->getJson(route('list', $query))
        ->assertUnprocessable()
        ->assertJsonValidationErrors($field);
})->with([
    'negative' => [['min_price' => -1], 'min_price'],
    'fractional' => [['max_price' => '3.5'], 'max_price'],
    'inverted' => [['min_price' => 100, 'max_price' => 99], 'max_price'],
]);

it('uses the cheapest active SKU and requires combined filters to match one SKU', function () {
    $product = Product::create(['name' => 'Tumbler', 'slug' => 'mixed-skus', 'status' => 'published']);
    $product->variants()->createMany([
        ['sku' => 'PINK-500', 'color_hex' => '#ffaaaa', 'size' => '500 mL', 'regular_price' => 100000, 'sale_price' => 100000],
        ['sku' => 'PINK-750', 'color_hex' => '#ffaaaa', 'size' => '750 mL', 'regular_price' => 150000, 'sale_price' => 120000],
        ['sku' => 'RED-750', 'color_hex' => '#ff0000', 'size' => '750 mL', 'regular_price' => 170000, 'sale_price' => 90000],
        ['sku' => 'INACTIVE', 'color_hex' => '#ffaaaa', 'size' => '750 mL', 'regular_price' => 0, 'is_active' => false],
    ]);
    Product::create(['name' => 'Tumbler tanpa harga', 'slug' => 'unpriced', 'status' => 'published'])
        ->variants()->create(['sku' => 'UNPRICED']);

    $this->get(route('list', ['sort' => 'price']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('products.data.0.price', 170000)
            ->where('products.data.0.sale_price', 90000)
            ->where('products.data.1.price', null));

    $filters = ['color' => '#ffaaaa', 'size' => '750 mL', 'availability' => 'promo'];
    $this->get(route('list', [...$filters, 'max_price' => 119999]))
        ->assertInertia(fn (Assert $page) => $page->has('products.data', 0));
    $this->get(route('list', [...$filters, 'max_price' => 120000]))
        ->assertInertia(fn (Assert $page) => $page
            ->has('products.data', 1)
            ->where('products.data.0.price', 150000)
            ->where('products.data.0.sale_price', 120000));
    $this->get(route('list', ['color' => '#ffaaaa', 'size' => '500 mL']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('products.data.0.price', 100000)
            ->where('products.data.0.sale_price', null)
            ->where('products.data.0.badge', null));
});
