<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('customers are restricted to active admins and customer records', function () {
    $this->get('/admin/customers')->assertRedirect(route('login'));
    $customer = User::factory()->create(['role' => 'customer']);
    foreach ([$customer, User::factory()->create(['role' => 'admin', 'is_active' => false])] as $user) {
        $this->actingAs($user)->get('/admin/customers')->assertForbidden();
        $this->post('/admin/customers')->assertForbidden();
        $this->patch("/admin/customers/{$customer->id}/status", ['is_active' => false])->assertForbidden();
    }
    $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
    $this->actingAs($admin)->get('/admin/customers/detail?id='.$admin->id)->assertNotFound();
    $this->get('/admin/customers/detail')->assertNotFound();
    $this->patch("/admin/customers/{$admin->id}")->assertNotFound();
    $this->patch("/admin/customers/{$admin->id}/status", ['is_active' => false])->assertNotFound();
    $this->getJson('/admin/customers?sort=password')->assertUnprocessable();
});

test('customer listing scopes search, totals, pagination and order history', function () {
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $this->get('/admin/customers')->assertInertia(fn (Assert $p) => $p->where('stats', [0, 0, 0])->has('customers.data', 0));
    User::factory()->count(10)->create(['role' => 'customer', 'is_active' => false, 'created_at' => now()->subDays(32)]);
    $customer = User::factory()->create(['role' => 'customer', 'is_active' => true, 'phone' => '08123456789']);
    foreach (['pending', 'paid'] as $status) {
        $customer->orders()->create([
            'order_number' => 'TEST-'.$status, 'customer_name' => $customer->name, 'customer_email' => $customer->email,
            'customer_phone' => $customer->phone, 'payment_status' => $status, 'order_status' => 'processing',
            'subtotal' => 95000, 'grand_total' => 100000, 'shipping_cost' => 5000,
        ]);
    }
    $this->get('/admin/customers?page=2&sort=spent')->assertInertia(fn (Assert $p) => $p
        ->component('admin/customers/index')->where('stats', [11, 1, 1])->has('customers.data', 1));
    $this->get('/admin/customers?filter=Active&search=081234&sort=last')->assertInertia(fn (Assert $p) => $p
        ->where('customers.total', 1)->where('customers.data.0.orders_count', 2)->where('customers.data.0.spent', 100000)
        ->where('customers.data.0.last', now()->toFormattedDateString())->missing('customers.data.0.password'));
    $this->get('/admin/customers/detail?id='.$customer->id)->assertInertia(fn (Assert $p) => $p
        ->component('admin/customers/detail')->where('customer.email', $customer->email)
        ->where('customer.paid_orders', 1)->has('customer.orders', 2)->missing('customer.google_id'));
});

test('admin can create, edit and explicitly set customer access', function () {
    Storage::fake('public');
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $data = ['name' => 'Ayu', 'email' => 'ayu@example.test', 'phone' => '08123', 'role' => 'admin', 'email_verified_at' => now()];
    $this->post('/admin/customers', $data)->assertRedirect('/admin/customers');
    $customer = User::whereEmail($data['email'])->firstOrFail();
    expect($customer->role)->toBe('customer')->and($customer->email_verified_at)->toBeNull();
    $this->post('/admin/customers', $data)->assertSessionHasErrors('email');
    $url = '/admin/customers/'.$customer->id;
    $this->patch($url, ['phone' => 'bad'] + $data)->assertSessionHasErrors('phone');
    $customer->forceFill(['email_verified_at' => now()])->save();
    $this->post($url, ['_method' => 'patch', 'email' => 'updated@example.test', 'avatar_url' => UploadedFile::fake()->image('test.png')] + $data)->assertSessionHasNoErrors();
    expect($customer->refresh()->email)->toBe('updated@example.test')->and($customer->email_verified_at)->toBeNull()->and($customer->avatar_url)->not->toBeNull();
    $customer->forceFill(['google_id' => 'google-test'])->save();
    $this->patch($url, $data)->assertSessionHasErrors('email');
    foreach ([false, false, true] as $active) {
        $this->patch($url.'/status', ['is_active' => $active])->assertSessionHasNoErrors();
        expect($customer->refresh()->is_active)->toBe($active);
    }
});
