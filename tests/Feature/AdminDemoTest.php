<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('admin demo pages load without shop or business props', function () {
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $this->get('/admin')->assertRedirect('/admin/dashboard');

    foreach ([
        'dashboard' => 'dashboard',
        'products' => 'products/index',
        'products/create' => 'products/create',
        'products/1' => 'products/show',
        'orders' => 'orders/index',
        'orders/ORD0001' => 'orders/show',
        'filters' => 'filters/index',
        'customers' => 'customers/index',
        'customers/detail' => 'customers/detail',
        'analytics' => 'analytics/index',
        'messages' => 'messages/index',
        'settings' => 'settings/index',
    ] as $uri => $component) {
        $this->get('/admin/'.$uri)->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('admin/'.$component)
            ->missing('shop')
            ->missing('auth')
            ->missing('orders')
            ->missing('products')
        );
    }

    $this->post('/admin/products')->assertMethodNotAllowed();
    $this->get('/admin/orders/1')->assertNotFound();
    $this->get('/admin-old/dashboard')->assertNotFound();
    $this->get('/admin/settings/profile')->assertRedirect('/settings/profile');
    $this->get('/settings/profile')->assertOk();
});

test('admin demo excludes guests, customers and inactive admins', function () {
    $this->get('/admin/products')->assertRedirect(route('login'));
    foreach ([['customer', true], ['admin', false]] as [$role, $active]) {
        $this->actingAs(User::factory()->create(['role' => $role, 'is_active' => $active]))
            ->get('/admin/products')->assertForbidden();
    }
});
