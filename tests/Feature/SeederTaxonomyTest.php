<?php

use App\Models\Banner;
use App\Models\BlogArticle;
use App\Models\Category;
use App\Models\Collection;
use App\Models\FlashSale;
use App\Models\GalleryImage;
use App\Models\NewProductGalleryImage;
use App\Models\NewProductPage;
use App\Models\Page;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\SiteSetting;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\FlashSaleSeeder;
use Database\Seeders\UserSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

it('seeds the Tumbler catalog, content, and local test accounts', function () {
    $this->seed(DatabaseSeeder::class);

    expect(Category::withCount('products')->orderBy('slug')->pluck('products_count', 'slug')->all())->toBe([
        'tumbler-mug' => 3,
        'tumbler-olahraga' => 3,
        'tumbler-sedotan' => 3,
        'tumbler-termos' => 3,
        'tumbler-tutup-flip' => 3,
        'tumbler-tutup-putar' => 3,
    ])
        ->and(Collection::pluck('slug')->sort()->values()->all())->toBe(['bepergian', 'sehari-hari'])
        ->and(Product::where('status', 'published')->count())->toBe(18)
        ->and(FlashSale::count())->toBe(6)
        ->and(Product::whereHas('flashSale')->distinct()->count('category_id'))->toBe(6)
        ->and(Product::whereDoesntHave('collections')->exists())->toBeFalse()
        ->and(Product::whereDoesntHave('primaryImage')->exists())->toBeFalse()
        ->and(Product::whereHas('variants', fn ($query) => $query->catalogPriced()->whereColumn('sale_price', '<', 'regular_price'))->count())->toBe(3)
        ->and(ProductVariant::count())->toBe(70)
        ->and(ProductVariant::query()->catalogPriced()->count())->toBe(70)
        ->and(ProductVariant::where('is_active', true)->where('stock', 0)->sole()->sku)->toBe('TMB-HARIAN-750-PINK')
        ->and(SiteSetting::where('key', 'store_name')->sole()->value)->toBe('Tumbler')
        ->and(SiteSetting::where('key', 'store_postal_code')->sole()->value)->toBe('60111')
        ->and(Page::where('slug', 'care-guide')->exists())->toBeTrue()
        ->and(User::where('email', 'admin@tumbler.example.test')->sole()->role)->toBe('admin');

    foreach (ProductVariant::all() as $variant) {
        expect($variant->size)->toMatch('/^[1-9]\d* mL$/')
            ->and($variant->weight)->toBeGreaterThan(0)
            ->and($variant->length)->toBeGreaterThan(0)
            ->and($variant->width)->toBeGreaterThan(0)
            ->and($variant->height)->toBeGreaterThan(0);

        if ($variant->image_url !== null) {
            expect(is_file(public_path(ltrim($variant->image_url, '/'))))->toBeTrue();
        }
    }

    $photos = ProductImage::pluck('image_url');
    expect($photos)->toHaveCount(21)
        ->and($photos->unique())->toHaveCount(21);

    foreach ($photos as $photo) {
        expect($photo)->toStartWith('/img/tumbler/products/')
            ->and(is_file(public_path(ltrim($photo, '/'))))->toBeTrue();
    }

    $categoryImages = Category::pluck('image_url', 'slug');

    foreach ($categoryImages as $slug => $image) {
        expect($image)->toBe("/img/tumbler/categories/{$slug}.webp");
    }

    $images = $categoryImages->values()
        ->merge(Banner::pluck('image_desktop_url'))->merge(Banner::pluck('image_mobile_url'))
        ->merge(Collection::pluck('banner_desktop_url'))->merge(Collection::pluck('banner_mobile_url'))
        ->merge(GalleryImage::pluck('image_url'))->merge(BlogArticle::pluck('image_url'))
        ->merge(NewProductPage::pluck('hero_image_url'))->merge(NewProductPage::pluck('story_image_url'))
        ->merge(NewProductGalleryImage::pluck('image_url'));

    foreach ($images as $image) {
        expect(is_file(public_path(ltrim($image, '/'))))->toBeTrue();
    }
});

it('preserves flash sale selections even after an admin clears the carousel', function () {
    $this->seed(DatabaseSeeder::class);
    $this->actingAs(User::where('role', 'admin')->sole());

    $this->delete(route('admin.flash-sales.destroy', FlashSale::firstOrFail()))->assertRedirect();
    $this->seed(FlashSaleSeeder::class);
    expect(FlashSale::count())->toBe(5);

    foreach (FlashSale::all() as $entry) {
        $this->delete(route('admin.flash-sales.destroy', $entry))->assertRedirect();
    }

    $this->seed(FlashSaleSeeder::class);
    expect(FlashSale::count())->toBe(0);
});

it('preserves edits, stock and reservations when rerun', function () {
    $this->seed(DatabaseSeeder::class);

    $product = Product::where('slug', 'tumbler-harian')->firstOrFail();
    $variant = $product->variants()->where('sku', 'TMB-HARIAN-500-PUTIH')->firstOrFail();
    $primary = $product->primaryImage()->firstOrFail();
    $customProduct = Product::where('slug', 'tumbler-travel')->firstOrFail();
    $customPhoto = $customProduct->primaryImage()->firstOrFail();
    $user = User::where('email', 'admin@tumbler.example.test')->firstOrFail();
    $setting = SiteSetting::where('key', 'store_name')->firstOrFail();
    $banner = Banner::where('placement', 'homepage')->firstOrFail();
    $category = Category::where('slug', 'tumbler-sedotan')->sole();
    $customCategory = Category::where('slug', 'tumbler-termos')->sole();
    $galleryImage = GalleryImage::where('image_url', '/img/tumbler/products/harian-01.webp')->sole();
    $newProductPage = NewProductPage::sole();
    $deletedImage = $product->images()->where('is_primary', false)->firstOrFail();

    $product->update(['name' => 'Nama dari admin']);
    $variant->update(['stock' => 7, 'reserved_stock' => 2, 'regular_price' => 135000, 'image_url' => '/img/tumbler/harian-putih.webp']);
    $primary->update(['image_url' => '/img/tumbler/harian-putih.webp', 'alt_text' => 'Ilustrasi demo Tumbler Harian warna Putih']);
    $customProduct->update(['slug' => 'travel-edit-admin']);
    $customPhoto->update(['image_url' => '/storage/admin-travel.webp']);
    $user->update(['password' => 'changed-password-test']);
    $setting->update(['value' => 'Nama toko dari admin']);
    $banner->update(['title' => 'Banner dari admin', 'image_desktop_url' => '/storage/admin-banner.webp', 'image_mobile_url' => '/img/tumbler/hero.webp']);
    $category->update(['image_url' => null]);
    $customCategory->update(['image_url' => '/storage/admin-category.webp']);
    $galleryImage->update(['image_url' => '/img/tumbler/harian-putih.webp', 'alt_text' => 'Foto dari editor']);
    $newProductPage->update(['hero_image_url' => '/img/tumbler/sedotan-pink.webp', 'story_image_url' => '/storage/admin-story.webp']);
    $deletedImage->update(['image_url' => '/img/tumbler/harian-pink.webp']);
    $deletedImage->delete();

    $this->seed(DatabaseSeeder::class);

    expect(Category::count())->toBe(6)
        ->and(Product::count())->toBe(18)
        ->and(ProductVariant::count())->toBe(70)
        ->and(ProductImage::withTrashed()->count())->toBe(21)
        ->and(User::count())->toBe(2)
        ->and($product->refresh()->name)->toBe('Nama dari admin')
        ->and($variant->refresh()->stock)->toBe(7)
        ->and($variant->reserved_stock)->toBe(2)
        ->and($variant->regular_price)->toBe('135000.00')
        ->and($variant->image_url)->toBeNull()
        ->and($primary->refresh()->image_url)->toBe('/img/tumbler/products/harian-01.webp')
        ->and($primary->alt_text)->toBe('Foto referensi Tumbler Harian')
        ->and($customProduct->refresh()->slug)->toBe('travel-edit-admin')
        ->and($customPhoto->refresh()->image_url)->toBe('/storage/admin-travel.webp')
        ->and(Hash::check('changed-password-test', $user->refresh()->password))->toBeTrue()
        ->and($setting->refresh()->value)->toBe('Nama toko dari admin')
        ->and($banner->refresh()->title)->toBe('Banner dari admin')
        ->and($banner->image_desktop_url)->toBe('/storage/admin-banner.webp')
        ->and($banner->image_mobile_url)->toBe('/img/tumbler/site/hero-mobile.webp')
        ->and($category->refresh()->image_url)->toBe('/img/tumbler/categories/tumbler-sedotan.webp')
        ->and($customCategory->refresh()->image_url)->toBe('/storage/admin-category.webp')
        ->and(GalleryImage::count())->toBe(3)
        ->and($galleryImage->refresh()->image_url)->toBe('/img/tumbler/products/harian-01.webp')
        ->and($galleryImage->alt_text)->toBe('Foto dari editor')
        ->and($newProductPage->refresh()->hero_image_url)->toBe('/img/tumbler/products/sedotan-01.webp')
        ->and($newProductPage->story_image_url)->toBe('/storage/admin-story.webp')
        ->and($deletedImage->refresh()->trashed())->toBeTrue()
        ->and($deletedImage->image_url)->toBe('/img/tumbler/harian-pink.webp');
});

it('does not seed demo accounts outside local and testing', function () {
    $this->app['env'] = 'production';

    (new UserSeeder)->run();

    expect(User::count())->toBe(0);
});
