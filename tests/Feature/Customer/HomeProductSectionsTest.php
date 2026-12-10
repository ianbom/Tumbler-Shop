<?php

use App\Models\Category;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('shows latest new arrivals and latest best sellers on home page', function () {
    $baseTime = Carbon::parse('2026-05-21 10:00:00');

    foreach (range(1, 6) as $index) {
        createHomeProduct([
            'name' => "New Arrival {$index}",
            'is_new_arrival' => true,
            'created_at' => $baseTime->copy()->addMinutes($index),
        ]);
    }

    createHomeProduct([
        'name' => 'Sale Only Product',
        'sale_price' => 90000,
        'is_new_arrival' => false,
        'created_at' => $baseTime->copy()->addMinutes(20),
    ]);

    foreach (range(1, 9) as $index) {
        createHomeProduct([
            'name' => "Best Seller {$index}",
            'is_best_seller' => true,
            'created_at' => $baseTime->copy()->addMinutes($index),
        ]);
    }

    createHomeProduct([
        'name' => 'Featured Only Product',
        'is_featured' => true,
        'is_best_seller' => false,
        'created_at' => $baseTime->copy()->addMinutes(30),
    ]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('welcome')
            ->has('wePresent', 5)
            ->where('wePresent.0.name', 'New Arrival 6')
            ->where('wePresent.4.name', 'New Arrival 2')
            ->has('mostLoved', 8)
            ->where('mostLoved.0.name', 'Best Seller 9')
            ->where('mostLoved.7.name', 'Best Seller 2')
            ->has('homeProducts', 12));
});

it('renders the empty home catalog with default sorting', function () {
    $this->get(route('home', ['sort' => 'invalid', 'order' => 'asc']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('heroBanners', 0)
            ->has('homeCategories', 0)
            ->where('heroFilters', ['sizes' => [], 'colors' => []])
            ->has('homeProducts', 0)
            ->has('mostLoved', 0)
            ->where('homePromoCount', 0)
            ->where('homeSort', ['sort' => 'latest', 'order' => 'desc']));
});

it('lists active categories with published counts and orders home products by effective price', function () {
    $gear = Category::query()->create(['name' => 'Gear', 'slug' => 'gear', 'image_url' => '/gear.webp', 'sort_order' => 2, 'is_active' => true]);
    Category::query()->create(['name' => 'Accessories', 'slug' => 'accessories', 'sort_order' => 1, 'is_active' => true]);
    Category::query()->create(['name' => 'Hidden', 'slug' => 'hidden', 'sort_order' => 0, 'is_active' => false]);

    createHomeProduct(['category_id' => $gear->id, 'name' => 'Discounted', 'regular_price' => 400000, 'sale_price' => 50000]);
    createHomeProduct(['category_id' => $gear->id, 'name' => 'Regular', 'regular_price' => 100000]);
    createHomeProduct(['category_id' => $gear->id, 'name' => 'Draft', 'status' => 'draft', 'regular_price' => 20000, 'sale_price' => 10000]);

    $this->get(route('home', ['sort' => 'price', 'order' => 'asc']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('homeCategories', 2)
            ->where('homeCategories.0.slug', 'accessories')
            ->where('homeCategories.0.products_count', 0)
            ->where('homeCategories.1.image_url', '/gear.webp')
            ->where('homeCategories.1.products_count', 2)
            ->where('homePromoCount', 1)
            ->where('homeSort', ['sort' => 'price', 'order' => 'asc'])
            ->has('homeProducts', 2)
            ->where('homeProducts.0.title', 'Discounted')
            ->where('homeProducts.1.title', 'Regular')
            ->reloadOnly(['homeProducts', 'homeSort'], fn (Assert $partial) => $partial
                ->has('homeProducts', 2)
                ->missing('homeCategories')));

    $this->get(route('home', ['sort' => 'price', 'order' => 'desc']))
        ->assertInertia(fn (Assert $page) => $page->where('homeProducts.0.title', 'Regular'));
});

it('offers distinct hero filters for purchasable catalog variants', function () {
    $product = createHomeProduct(['name' => 'Hero Filter Tumbler']);
    $draft = createHomeProduct(['status' => 'draft']);

    $product->variants()->createMany([
        ['sku' => 'HERO-1', 'size' => '1000 mL', 'color_hex' => '#B91C3C', 'color_name' => 'Merah', 'regular_price' => 100000],
        ['sku' => 'HERO-2', 'size' => '500 mL', 'color_hex' => '#FFFFFF', 'color_name' => 'Putih', 'regular_price' => 100000],
        ['sku' => 'HERO-3', 'size' => '500 mL', 'color_hex' => '#ffffff', 'color_name' => 'Putih', 'regular_price' => 100000],
        ['sku' => 'HERO-4', 'size' => '350 mL', 'color_hex' => '#000000', 'regular_price' => 100000, 'is_active' => false],
        ['sku' => 'HERO-5', 'size' => '250 mL', 'color_hex' => '#000000'],
    ]);
    $draft->variants()->create(['sku' => 'HERO-DRAFT', 'size' => '710 mL', 'color_hex' => '#000000', 'regular_price' => 100000]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('heroFilters', [
            'sizes' => ['500 mL', '1000 mL'],
            'colors' => [['name' => 'Merah', 'hex' => '#B91C3C'], ['name' => 'Putih', 'hex' => '#FFFFFF']],
        ]));

    $this->get(route('list', ['size' => '1000 mL', 'color' => '#B91C3C']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('products.data', 1));

    $this->get(route('list', ['size' => '500 mL', 'color' => '#B91C3C']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('products.data', 0));
});

/**
 * @param  array<string, mixed>  $overrides
 */
function createHomeProduct(array $overrides = []): Product
{
    $name = (string) ($overrides['name'] ?? 'Home Product '.Str::random(8));
    $timestamps = array_intersect_key($overrides, array_flip(['created_at', 'updated_at']));
    $prices = array_intersect_key($overrides, array_flip(['regular_price', 'sale_price']));
    $attributes = array_diff_key($overrides, $timestamps, $prices);

    $product = Product::query()->create([
        ...[
            'name' => $name,
            'slug' => Str::slug($name).'-'.Str::lower(Str::random(6)),
            'status' => 'published',
        ],
        ...$attributes,
    ]);

    if ($timestamps !== []) {
        $product->forceFill([
            ...$timestamps,
            'updated_at' => $timestamps['updated_at'] ?? $timestamps['created_at'],
        ])->save();
    }

    $product->variants()->create(['sku' => 'HOME-'.$product->id, 'regular_price' => 100000, ...$prices]);

    return $product;
}
