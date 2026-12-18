<?php

use App\Models\Banner;
use Database\Seeders\BannerSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('passes a single responsive image for home banners', function () {
    Banner::query()->create([
        'title' => 'Hero Banner',
        'image_desktop_url' => '/storage/banners/hero-desktop.jpg',
        'sort_order' => 1,
        'is_active' => true,
    ]);

    $this->get(route('home'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('welcome')
            ->where('heroBanners.0.image_desktop_url', '/storage/banners/hero-desktop.jpg')
            ->missing('heroBanners.0.image_mobile_url'));
});

it('seeds the banner directory once and links each active slide to the catalog', function () {
    $this->seed(BannerSeeder::class);
    $this->seed(BannerSeeder::class);
    $images = collect(glob(public_path('banner/*.{jpeg,jpg,png,webp,avif,gif}'), GLOB_BRACE))
        ->map(fn ($file) => '/banner/'.rawurlencode(basename($file)));
    expect($images)->not->toBeEmpty()
        ->and(Banner::pluck('image_desktop_url')->all())->toEqualCanonicalizing($images->all());
    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->has('heroBanners', $images->count())
        ->where('heroBanners', fn ($slides) => $slides->every(fn ($slide) => $slide['button_url'] === '/list')));
});
