<?php

use App\Models\Banner;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('manages shared homepage images from the admin banner list', function () {
    Storage::fake('public');
    foreach (['placement', 'subtitle', 'image_mobile_url', 'button_text'] as $column) {
        expect(Schema::hasColumn('banners', $column))->toBeFalse();
    }
    $url = route('admin.banners.index');
    $this->get($url)->assertRedirect(route('login'));
    $this->actingAs(User::factory()->create())->post($url)->assertForbidden();
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $this->get($url)->assertInertia(fn (Assert $page) => $page->component('admin/banners/index')->missing('stats')->has('banners.data', 0));
    $data = ['title' => 'Summer', 'button_url' => '/list?sort=price', 'sort_order' => 3, 'is_active' => '1'];
    $this->post($url, [...$data, 'button_url' => 'javascript:alert(1)'])->assertSessionHasErrors(['button_url', 'image_desktop']);
    $this->post($url, [...$data, 'image_desktop' => UploadedFile::fake()->image('hero.png')])->assertSessionHasNoErrors()->assertRedirect($url);
    $banner = Banner::sole();
    $image = $banner->image_desktop_url;
    Storage::disk('public')->assertExists(substr($image, 9));
    Banner::create(['title' => 'First', 'sort_order' => 1, 'image_desktop_url' => '/img/first.jpg']);
    $this->get('/')->assertInertia(fn (Assert $page) => $page->where('heroBanners.0.title', 'First')->where('heroBanners.1.image_desktop_url', $image));
    $edit = route('admin.banners.update', $banner);
    $this->post($edit, [...$data, '_method' => 'put', 'title' => 'Winter', 'is_active' => '0'])->assertSessionHasNoErrors();
    expect($banner->refresh()->image_desktop_url)->toBe($image);
    $this->get($url.'?availability=inactive&search=Winter&sort=title')->assertInertia(fn (Assert $page) => $page->has('banners.data', 1)
        ->where('banners.data.0.title', 'Winter')->missing('stats'));
    $this->get('/')->assertInertia(fn (Assert $page) => $page->has('heroBanners', 1));
    $this->post($edit, [...$data, '_method' => 'put', 'image_desktop' => UploadedFile::fake()->image('replacement.jpg')])->assertSessionHasNoErrors();
    Storage::disk('public')->assertMissing(substr($image, 9))->assertExists(substr($banner->refresh()->image_desktop_url, 9));
});
