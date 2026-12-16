<?php

use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('restricts the category list to active admins', function () {
    $url = route('admin.categories.index');
    $this->get($url)->assertRedirect(route('login'));
    $category = Category::create(['name' => 'Travel', 'slug' => 'travel']);
    foreach ([['customer', true], ['admin', false]] as [$role, $active]) {
        $this->actingAs(User::factory()->create(['role' => $role, 'is_active' => $active]))->get($url)->assertForbidden();
        $this->post($url)->assertForbidden();
        $this->put(route('admin.categories.update', $category))->assertForbidden();
    }
});

it('counts direct products, filters categories and opens the matching product list', function () {
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $url = route('admin.categories.index');
    $this->get($url)->assertInertia(fn (Assert $page) => $page->component('admin/categories/index')
        ->missing('stats')->has('categories.data', 0));
    $root = Category::create(['name' => 'Travel', 'slug' => 'travel']);
    $child = $root->children()->create(['name' => 'Daily', 'slug' => 'bottle', 'is_active' => false]);
    Category::create(['name' => 'Removed', 'slug' => 'removed'])->delete();
    $child->products()->create(['name' => 'Harian', 'slug' => 'harian', 'sku' => 'HRN', 'status' => 'published']);
    $root->products()->create(['name' => 'Deleted', 'slug' => 'deleted', 'sku' => 'DEL'])->delete();
    $this->get($url.'?sort=products&direction=desc')->assertInertia(fn (Assert $page) => $page
        ->missing('stats')->where('categories.total', 2)
        ->where('categories.data.0.parent', 'Travel')->where('categories.data.0.products_count', 1));
    foreach (['active' => 'Travel', 'empty' => 'Travel', 'inactive' => 'Daily'] as $filter => $name) {
        $this->get($url.'?availability='.$filter)->assertInertia(fn (Assert $page) => $page
            ->where('categories.total', 1)->where('categories.data.0.name', $name));
    }
    $this->get($url.'?search=bott')->assertInertia(fn (Assert $page) => $page->where('categories.data.0.id', $child->id));
    $this->get(route('admin.products.index', ['category_id' => $child->id]))->assertInertia(fn (Assert $page) => $page
        ->where('products.total', 1)->where('products.data.0.name', 'Harian'));
    foreach (range(1, 4) as $n) {
        Category::create(['name' => 'Category '.$n, 'slug' => 'category-'.$n]);
    }
    $this->get($url.'?per_page=5&page=2')->assertInertia(fn (Assert $page) => $page->has('categories.data', 1));
    $this->getJson($url.'?sort=invalid&per_page=999')->assertUnprocessable();
});

it('creates and edits categories from the list and validates replacements', function () {
    Storage::fake('public');
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $url = route('admin.categories.index');
    $data = ['name' => 'Travel', 'slug' => 'travel', 'sort_order' => 4, 'description' => 'Daily use', 'is_active' => true];
    $this->post($url, $data + ['image' => UploadedFile::fake()->image('travel.png')])
        ->assertSessionHasNoErrors()->assertRedirect($url);
    $category = Category::sole();
    $old = str($category->image_url)->after('/storage/')->toString();
    Storage::disk('public')->assertExists($old);
    $this->get($url)->assertInertia(fn (Assert $page) => $page
        ->where('categories.data.0.description', 'Daily use')->where('categories.data.0.sort_order', 4));
    $this->post($url, $data)->assertSessionHasErrors('slug');
    $update = route('admin.categories.update', $category);
    $this->put($update, ['sort_order' => -1, 'image' => UploadedFile::fake()->create('bad.txt')] + $data)
        ->assertSessionHasErrors(['sort_order', 'image']);
    $this->from($url.'?search=travel')->put($update, ['name' => 'Travel mug', 'is_active' => false] + $data)
        ->assertSessionHasNoErrors()->assertRedirect($url.'?search=travel');
    expect($category->refresh()->name)->toBe('Travel mug')->and($category->is_active)->toBeFalse();
    Storage::disk('public')->assertExists($old);
    $this->post($update, ['_method' => 'put', 'image' => UploadedFile::fake()->image('new.jpg')] + $data)
        ->assertSessionHasNoErrors();
    Storage::disk('public')->assertMissing($old);
    Storage::disk('public')->assertExists(str($category->refresh()->image_url)->after('/storage/')->toString());
});
