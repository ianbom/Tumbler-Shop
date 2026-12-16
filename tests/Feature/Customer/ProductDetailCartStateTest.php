<?php

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use App\Models\Wishlist;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('renders formatted product descriptions with safe links and no executable attributes', function () {
    $description = '<h2>Care</h2><ul><li><mark><strong>Wash</strong></mark></li></ul><a href="https://example.com" onclick=bad>Guide</a><a href="javascript:bad">Text</a><script>bad</script>';
    $product = createDetailProduct(['description' => $description]);
    $this->get(route('detail', ['product' => $product->slug]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('product.description',
            '<h2>Care</h2><ul><li><mark><strong>Wash</strong></mark></li></ul><a href="https://example.com" target="_blank" rel="noopener noreferrer">Guide</a>Text'));
    expect($product->refresh()->description)->toBe($description);
});

it('includes existing cart quantity for each product detail variant', function () {
    $user = User::factory()->create();
    $product = createDetailProduct();
    $variant = ProductVariant::query()->create([
        'product_id' => $product->id,
        'sku' => 'SKU-'.Str::upper(Str::random(8)),
        'color_name' => 'Black',
        'size' => '500 mL',
        'regular_price' => 100000,
        'sale_price' => 90000,
        'stock' => 5,
        'reserved_stock' => 0,
        'is_active' => true,
    ]);
    $cart = Cart::query()->create(['user_id' => $user->id]);
    CartItem::query()->create([
        'cart_id' => $cart->id,
        'product_id' => $product->id,
        'product_variant_id' => $variant->id,
        'quantity' => 5,
        'price_snapshot' => 100000,
    ]);

    $this->actingAs($user)
        ->get(route('detail', ['product' => $product->slug]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/products/detail-product')
            ->where('product.description', '<p>Functional gear for every journey.</p>')
            ->where('product.variants.0.regular_price', 100000)
            ->where('product.variants.0.sale_price', 90000)
            ->where('product.variants.0.id', $variant->id)
            ->where('product.variants.0.available_stock', 5)
            ->where('product.variants.0.cart_quantity', 5));
});

it('includes all product and active variant photos without duplicates', function () {
    $product = createDetailProduct();
    $expectedUrls = [];

    for ($position = 0; $position < 7; $position++) {
        $imageUrl = "/storage/product/photo-{$position}.jpg";
        $expectedUrls[] = $imageUrl;
        $product->images()->create([
            'image_url' => $imageUrl,
            'alt_text' => "Photo {$position}",
            'sort_order' => $position,
        ]);
    }

    $variantUrl = '/storage/product/variant-photo.jpg';
    foreach ([$expectedUrls[0], $variantUrl, $variantUrl, '/storage/product/inactive-photo.jpg'] as $position => $imageUrl) {
        $product->variants()->create([
            'sku' => 'SKU-'.Str::upper(Str::random(8)),
            'color_name' => "Color {$position}",
            'stock' => 5,
            'reserved_stock' => 0,
            'image_url' => $imageUrl,
            'is_active' => $position < 3,
        ]);
    }
    $expectedUrls[] = $variantUrl;

    $this->get(route('detail', ['product' => $product->slug]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/products/detail-product')
            ->has('product.images', 8)
            ->where('product.images', fn ($images) => collect($images)->pluck('url')->all() === $expectedUrls));
});

it('includes the signed-in wishlist state on both recommendation lists', function () {
    $user = User::factory()->create();
    $product = createDetailProduct();
    $recommendation = createDetailProduct(['is_featured' => true]);
    Wishlist::query()->create(['user_id' => $user->id, 'product_id' => $recommendation->id]);

    $this->actingAs($user)
        ->get(route('detail', ['product' => $product->slug]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('relatedProducts.0.id', $recommendation->id)
            ->where('relatedProducts.0.is_featured', true)
            ->where('relatedProducts.0.is_wishlisted', true)
            ->where('recentProducts.0.is_wishlisted', true));
});

/**
 * @param  array<string, mixed>  $overrides
 */
function createDetailProduct(array $overrides = []): Product
{
    $name = (string) ($overrides['name'] ?? 'Detail Product '.Str::random(8));

    return Product::query()->create([
        ...[
            'name' => $name,
            'slug' => Str::slug($name).'-'.Str::lower(Str::random(6)),
            'status' => 'published',
            'description' => '<p>Functional gear for every journey.</p>',
        ],
        ...$overrides,
    ]);
}
