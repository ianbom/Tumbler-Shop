<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('admin demo pages load without shop or business props', function () {
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    $this->get('/admin')->assertRedirect('/admin/dashboard');

    foreach ([
        'filters' => 'filters/index',
        'messages' => 'messages/index',
    ] as $uri => $component) {
        $this->get('/admin/'.$uri)->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('admin/'.$component)
            ->missing('shop')
            ->missing('auth')
            ->missing('orders')
            ->missing('products')
        );
    }

    $this->get('/admin/products/999999')->assertNotFound();
    $this->get('/admin/orders/1')->assertNotFound();
    $this->get('/admin-old/dashboard')->assertNotFound();
    foreach (['/settings/profile', '/settings/security', '/admin/settings/profile', '/admin/settings/security'] as $removed) {
        $this->get($removed)->assertNotFound();
    }
});

test('admin demo excludes guests, customers and inactive admins', function () {
    $this->get('/admin/products')->assertRedirect(route('login'));
    foreach ([['customer', true], ['admin', false]] as [$role, $active]) {
        $this->actingAs(User::factory()->create(['role' => $role, 'is_active' => $active]))
            ->get('/admin/products')->assertForbidden();
        $this->post('/admin/products/bulk', ['ids' => [1], 'action' => 'delete'])->assertForbidden();
    }
});
