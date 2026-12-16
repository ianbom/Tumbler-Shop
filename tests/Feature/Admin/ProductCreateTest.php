<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

uses(RefreshDatabase::class);

it('creates a product with images, variants, and stock logs from the admin form payload', function () {
    Storage::fake('public');

    $admin = User::factory()->create([
        'role' => 'admin',
        'is_active' => true,
    ]);

    $category = Category::query()->create([
        'name' => 'Gamis',
        'slug' => 'gamis',
        'description' => 'Gamis category',
        'is_active' => true,
    ]);

    $payload = productPayload($category);

    $this->actingAs($admin)
        ->post(route('admin.products.store'), $payload)
        ->assertRedirect();

    $product = Product::query()
        ->where('slug', 'gamis-syari-pita')
        ->firstOrFail();

    expect($product)
        ->category_id->toBe($category->id)
        ->name->toBe('Gamis Syar\'i Pita')
        ->sku->toBe('GMS-001')
        ->description->toBe('Gamis premium dengan detail pita dan bahan nyaman.')
        ->status->toBe('published')
        ->is_featured->toBeTrue()
        ->is_new_arrival->toBeTrue()
        ->is_best_seller->toBeFalse();

    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'category_id' => $category->id,
        'name' => 'Gamis Syar\'i Pita',
        'slug' => 'gamis-syari-pita',
        'sku' => 'GMS-001',
        'status' => 'published',
        'is_featured' => true,
        'is_new_arrival' => true,
        'is_best_seller' => false,
    ]);

    $this->assertDatabaseHas('product_images', [
        'product_id' => $product->id,
        'alt_text' => 'Gamis Syar\'i Pita tampak depan',
        'sort_order' => 0,
        'is_primary' => true,
    ]);

    $image = $product->images()->firstOrFail();
    expect($image->image_url)->toStartWith('/storage/product/gamis-syari-pita/');
    Storage::disk('public')->assertExists(Str::after($image->image_url, '/storage/'));

    $variant = ProductVariant::query()
        ->where('sku', 'GMS-001-BLK-M')
        ->firstOrFail();

    expect($variant)
        ->product_id->toBe($product->id)
        ->color_name->toBe('Black')
        ->color_hex->toBe('#000000')
        ->size->toBe('M')
        ->stock->toBe(12)
        ->reserved_stock->toBe(0)
        ->is_active->toBeTrue();

    expect((float) $variant->regular_price)->toBe(15000.00);
    expect((float) $variant->sale_price)->toBe(12000.00);
    expect($variant->weight)->toBe(510)
        ->and($variant->length)->toBe(31)
        ->and($variant->width)->toBe(26)
        ->and($variant->height)->toBe(6);
    expect($variant->image_url)->toStartWith('/storage/product/gamis-syari-pita/variants/');
    Storage::disk('public')->assertExists(Str::after($variant->image_url, '/storage/'));

    $this->assertDatabaseHas('product_variants', [
        'id' => $variant->id,
        'product_id' => $product->id,
        'sku' => 'GMS-001-BLK-M',
        'color_name' => 'Black',
        'color_hex' => '#000000',
        'size' => 'M',
        'regular_price' => 15000,
        'sale_price' => 12000,
        'stock' => 12,
        'reserved_stock' => 0,
        'weight' => 510,
        'length' => 31,
        'width' => 26,
        'height' => 6,
        'is_active' => true,
    ]);

    $this->assertDatabaseHas('stock_logs', [
        'product_variant_id' => $variant->id,
        'user_id' => $admin->id,
        'type' => 'adjustment',
        'quantity' => 12,
        'stock_before' => 0,
        'stock_after' => 12,
        'reference_type' => 'manual_adjustment',
        'note' => 'Initial variant stock.',
    ]);
});

it('republishes an archived product only when it is ready for the storefront', function () {
    Storage::fake('public');
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $category = Category::create(['name' => 'Bottle', 'slug' => 'bottle', 'is_active' => true]);
    $this->post(route('admin.products.store'), productPayload($category))->assertSessionHasNoErrors();
    $product = Product::sole();
    $this->from(route('admin.products.index'));
    $this->post(route('admin.products.archive', $product))->assertSessionHasNoErrors();
    expect($product->refresh()->status)->toBe('archived');
    $this->post(route('admin.products.publish', $product))->assertSessionHasNoErrors()->assertRedirect(route('admin.products.index'));
    expect($product->refresh()->status)->toBe('published');

    $this->post(route('admin.products.archive', $product));
    $product->variants()->update(['is_active' => false]);
    $this->post(route('admin.products.publish', $product))->assertSessionHasErrors('product');
    expect($product->refresh()->status)->toBe('archived');
});

it('publishes selected drafts and archives atomically and opens their storefront detail', function () {
    Storage::fake('public');
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $category = Category::create(['name' => 'Bottle', 'slug' => 'bottle', 'is_active' => true]);
    foreach (['draft', 'archived'] as $status) {
        $data = productPayload($category);
        $data['sku'] = $status;
        $data['slug'] = 'bottle-'.$status;
        $data['status'] = $status;
        $data['variants'][0]['sku'] = $status.'-black';
        $this->post(route('admin.products.store'), $data)->assertSessionHasNoErrors();
    }
    $ids = Product::orderBy('id')->pluck('id')->all();
    $invalid = Product::create(['name' => 'Empty', 'slug' => 'empty', 'status' => 'draft']);
    $this->post(route('admin.products.bulk'), ['action' => 'publish', 'ids' => [...$ids, $invalid->id]])
        ->assertSessionHasErrors('product');
    expect(Product::whereKey($ids)->orderBy('id')->pluck('status')->all())->toBe(['draft', 'archived']);
    $this->post(route('admin.products.bulk'), ['action' => 'publish', 'ids' => $ids])->assertSessionHasNoErrors();
    expect(Product::whereKey($ids)->where('status', 'published')->count())->toBe(2);
    $this->get(route('admin.products.show', $ids[0]))->assertRedirect('/detail?product=bottle-draft');
    $this->get('/detail?product=bottle-draft')->assertOk();
});

/**
 * @return array<string, mixed>
 */
function productPayload(Category $category): array
{
    return [
        'category_id' => $category->id,
        'name' => 'Gamis Syar\'i Pita',
        'slug' => 'gamis-syari-pita',
        'sku' => 'GMS-001',
        'description' => 'Gamis premium dengan detail pita dan bahan nyaman.',
        'status' => 'published',
        'is_featured' => true,
        'is_new_arrival' => true,
        'is_best_seller' => false,
        'images' => [
            [
                'image_url' => null,
                'image' => UploadedFile::fake()->image('product-front.jpg', 800, 1067),
                'alt_text' => 'Gamis Syar\'i Pita tampak depan',
                'sort_order' => 0,
                'is_primary' => true,
            ],
        ],
        'variants' => [
            [
                'sku' => 'GMS-001-BLK-M',
                'color_name' => 'Black',
                'color_hex' => '#000000',
                'size' => 'M',
                'regular_price' => 15000,
                'sale_price' => 12000,
                'stock' => 12,
                'reserved_stock' => 2,
                'weight' => 510,
                'length' => 31,
                'width' => 26,
                'height' => 6,
                'image_url' => null,
                'image' => UploadedFile::fake()->image('variant-black.jpg', 800, 1067),
                'is_active' => true,
            ],
        ],
    ];
}
