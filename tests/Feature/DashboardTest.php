<?php

use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('the dashboard redirects users to their role landing page', function (string $role, string $destination) {
    $user = User::factory()->create(['role' => $role, 'is_active' => true]);
    $this->actingAs($user);

    $this->get(route('dashboard'))->assertRedirect(route($destination));
    $this->get(route($destination))->assertOk();
})->with([
    ['admin', 'admin.dashboard'],
    ['customer', 'my-profile'],
]);
