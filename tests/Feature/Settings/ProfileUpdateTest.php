<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('settings opens the account page for the signed-in role', function () {
    $this->actingAs(User::factory()->create(['role' => 'customer']))
        ->get('/settings')->assertRedirect(route('my-profile'));
    $this->get('/admin/settings')->assertForbidden();
    $this->delete('/admin/settings/account')->assertForbidden();
    $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]))
        ->get('/settings')->assertRedirect(route('admin.settings.index'));
});

test('profile information can be updated', function () {
    $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);

    $response = $this
        ->actingAs($user)
        ->post(route('admin.settings.account'), [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'current_password' => 'password',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('admin.settings.index'));

    $user->refresh();

    expect($user->name)->toBe('Test User');
    expect($user->email)->toBe('test@example.com');
    expect($user->email_verified_at)->toBeNull();
});

test('email verification status is unchanged when the email address is unchanged', function () {
    $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);

    $response = $this
        ->actingAs($user)
        ->post(route('admin.settings.account'), [
            'name' => 'Test User',
            'email' => $user->email,
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('admin.settings.index'));

    expect($user->refresh()->email_verified_at)->not->toBeNull();
});

test('profile phone must contain digits only', function () {
    $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);

    $this
        ->actingAs($user)
        ->post(route('admin.settings.account'), [
            'name' => 'Test User',
            'email' => $user->email,
            'phone' => '0812-abc-3456',
        ])
        ->assertSessionHasErrors('phone');

    $this
        ->actingAs($user)
        ->post(route('admin.settings.account'), [
            'name' => 'Test User',
            'email' => $user->email,
            'phone' => '08123456',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('admin.settings.index'));

    expect($user->refresh()->phone)->toBe('08123456');
});

test('user can delete their account', function () {
    $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);

    $response = $this
        ->actingAs($user)
        ->delete(route('admin.settings.account.destroy'), [
            'password' => 'password',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('home'));

    $this->assertGuest();
    $this->assertSoftDeleted($user);
});

test('correct password must be provided to delete account', function () {
    $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);

    $response = $this
        ->actingAs($user)
        ->from(route('admin.settings.index'))
        ->delete(route('admin.settings.account.destroy'), [
            'password' => 'wrong-password',
        ]);

    $response
        ->assertSessionHasErrors('password')
        ->assertRedirect(route('admin.settings.index'));

    expect($user->fresh())->not->toBeNull();
});
