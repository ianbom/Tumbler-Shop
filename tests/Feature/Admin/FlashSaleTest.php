<?php

use App\Models\FlashSale;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

function flashSaleProduct(string $slug): Product
{
    $product = Product::create(['name' => $slug, 'slug' => $slug, 'status' => 'published']);
    $product->variants()->create(['sku' => $slug, 'regular_price' => 120000]);

    return $product;
}

it('adds several products, replaces a selection and removes only its membership', function () {
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $first = flashSaleProduct('first');
    $second = flashSaleProduct('second');
    $third = flashSaleProduct('third');
    $index = route('admin.flash-sales.index');

    $this->from($index)->post(route('admin.flash-sales.store'), ['product_ids' => [$first->id, $second->id]])
        ->assertRedirect($index)->assertSessionHasNoErrors();
    $this->get($index)->assertInertia(fn (Assert $page) => $page
        ->component('admin/flash-sales/index')
        ->has('flashSales', 2)->where('flashSales.0.name', 'second')
        ->where('flashSales.0.price', 120000)
        ->has('products', 1)->where('products.0.id', $third->id));

    $entry = $first->flashSale;
    $this->put(route('admin.flash-sales.update', $entry), ['product_id' => $second->id])
        ->assertSessionHasErrors('product_id');
    $this->put(route('admin.flash-sales.update', $entry), ['product_id' => $third->id])
        ->assertSessionHasNoErrors();
    expect($entry->refresh()->product_id)->toBe($third->id);
    $this->assertDatabaseHas('flash_sale_history', ['product_id' => $third->id, 'price' => 120000, 'ended_at' => null]);
    $this->assertDatabaseMissing('flash_sale_history', ['product_id' => $first->id, 'ended_at' => null]);

    $third->delete();
    $this->get($index)->assertInertia(fn (Assert $page) => $page->where('flashSales.1.status', 'deleted'));
    $this->delete(route('admin.flash-sales.destroy', $second->flashSale))->assertRedirect();
    $this->assertModelExists($second);
    $this->assertDatabaseCount('flash_sale', 1);
    $this->assertDatabaseHas('admin_activity_logs', ['module' => 'flash-sales', 'action' => 'delete']);
    $third->forceDelete();
    $this->assertDatabaseCount('flash_sale', 0);
});

it('shows product photos, searches by SKU and lists all entries regardless of eligibility', function () {
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $product = flashSaleProduct('tumbler');
    $product->update(['sku' => 'ABC-123']);
    $product->images()->create(['image_url' => '/other.webp']);
    $product->images()->create(['image_url' => '/main.webp', 'is_primary' => true]);
    $this->get('/admin/flash-sales')->assertInertia(fn (Assert $page) => $page
        ->where('products.0.image', '/main.webp'));
    $product->flashSale()->create();
    $hidden = flashSaleProduct('hidden');
    $hidden->flashSale()->create();
    $hidden->variants()->update(['is_active' => false]);
    $this->get('/admin/flash-sales?search=ABC&sort=catalog_price')->assertInertia(fn (Assert $page) => $page
        ->where('pagination.total', 1)->where('flashSales.0.image', '/main.webp')->has('products', 0));
    $this->get('/admin/flash-sales?availability=inactive')->assertInertia(fn (Assert $page) => $page
        ->has('flashSales', 2)->missing('filters.availability'));
    foreach (range(1, 4) as $index) {
        flashSaleProduct('extra-'.$index)->flashSale()->create();
    }
    $this->get('/admin/flash-sales?sort=name&direction=asc&per_page=5&page=2')
        ->assertInertia(fn (Assert $page) => $page->where('pagination.total', 6)
            ->has('flashSales', 1)->where('flashSales.0.name', 'tumbler'));
    $this->getJson('/admin/flash-sales?sort=unknown')->assertUnprocessable();
});

it('rejects duplicate and unavailable selections without partially inserting a batch', function () {
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $first = flashSaleProduct('first');
    $first->flashSale()->create();
    $second = flashSaleProduct('second');
    $draft = flashSaleProduct('draft');
    $draft->update(['status' => 'draft']);
    $inactive = flashSaleProduct('inactive');
    $inactive->variants()->update(['is_active' => false]);

    foreach ([[], [$second->id, $second->id], [$second->id, $first->id], [$second->id, $draft->id], [$inactive->id], [99999]] as $ids) {
        $this->post(route('admin.flash-sales.store'), ['product_ids' => $ids])->assertSessionHasErrors();
    }
    $this->assertDatabaseCount('flash_sale', 1);
});

it('restricts flash sale management to active admins', function () {
    $entry = flashSaleProduct('one')->flashSale()->create();
    $this->get(route('admin.flash-sales.index'))->assertRedirect(route('login'));
    foreach ([['role' => 'customer'], ['role' => 'admin', 'is_active' => false]] as $attributes) {
        $this->actingAs(User::factory()->create($attributes));
        $this->get(route('admin.flash-sales.index'))->assertForbidden();
        $this->post(route('admin.flash-sales.store'))->assertForbidden();
        $this->put(route('admin.flash-sales.update', $entry))->assertForbidden();
        $this->delete(route('admin.flash-sales.destroy', $entry))->assertForbidden();
    }
    $this->assertModelExists($entry);
});

it('keeps catalog prices, wishlist and sold-out products across WIB midnight without fallback products', function () {
    $user = User::factory()->create();
    $first = flashSaleProduct('regular');
    $second = flashSaleProduct('discounted');
    $second->variants()->create(['sku' => 'promo', 'regular_price' => 150000, 'sale_price' => 90000]);
    $user->wishlists()->create(['product_id' => $second->id]);
    $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->has('flashSaleProducts', 0));
    $first->flashSale()->create();
    $second->flashSale()->create();
    $this->actingAs($user);
    $this->travelTo(now('Asia/Jakarta')->endOfDay());
    foreach ([0, 1] as $seconds) {
        $this->travel($seconds)->seconds();
        $this->get(route('home'))->assertInertia(fn (Assert $page) => $page
            ->has('flashSaleProducts', 2)
            ->where('flashSaleProducts.0.id', $second->id)
            ->where('flashSaleProducts.0.price', 150000)
            ->where('flashSaleProducts.0.sale_price', 90000)
            ->where('flashSaleProducts.0.is_wishlisted', true)
            ->where('flashSaleProducts.1.available_stock', 0)
            ->where('flashSaleProducts.1.price', 120000)
            ->where('flashSaleProducts.1.sale_price', null)
            ->where('homePromoCount', 1));
    }

    $first->update(['status' => 'archived']);
    $second->variants()->update(['regular_price' => null, 'sale_price' => null]);
    flashSaleProduct('other');
    $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->has('flashSaleProducts', 0));
    expect(FlashSale::count())->toBe(2);
});
