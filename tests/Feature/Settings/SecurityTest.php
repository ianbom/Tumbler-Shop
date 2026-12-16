<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Fortify\Features;

test('account settings unlocks two-factor management after password confirmation', function () {
    $this->skipUnlessFortifyHas(Features::twoFactorAuthentication());
    $user = User::factory()->create(['role' => 'admin', 'is_active' => true]);
    $this->actingAs($user)->get(route('admin.settings.index'))
        ->assertInertia(fn (Assert $page) => $page->component('admin/settings/index')
            ->where('account.needsPassword', true)->where('account.twoFactor', false));
    $this->postJson(route('password.confirm.store'), ['password' => 'wrong'])->assertUnprocessable();
    $this->postJson(route('password.confirm.store'), ['password' => 'password'])->assertCreated();
    $this->get(route('admin.settings.index'))
        ->assertInertia(fn (Assert $page) => $page->where('account.needsPassword', false)
            ->where('account.requiresConfirmation', true));
    $this->from(route('admin.settings.index'))->post(route('two-factor.enable'))
        ->assertRedirect(route('admin.settings.index'));
    $this->getJson(route('two-factor.qr-code'))->assertOk()->assertJsonStructure(['svg']);
    $this->delete(route('two-factor.disable'))->assertRedirect();
    expect($user->fresh()->two_factor_secret)->toBeNull();
});

test('account settings hides two-factor controls when disabled or unverified', function (bool $verified) {
    if ($verified) {
        config(['fortify.features' => []]);
    }
    $user = User::factory()->create(['role' => 'admin', 'is_active' => true, 'email_verified_at' => $verified ? now() : null]);
    $this->actingAs($user)->get(route('admin.settings.index'))
        ->assertInertia(fn (Assert $page) => $page->where('account.twoFactor', null));
    if (! $verified) {
        $this->delete(route('admin.settings.account.destroy'), ['password' => 'password'])
            ->assertRedirect(route('verification.notice'));
    }
})->with([true, false]);

test('password can be updated', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->from(route('my-profile'))
        ->put(route('user-password.update'), [
            'current_password' => 'password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('my-profile'));

    expect(Hash::check('new-password', $user->refresh()->password))->toBeTrue();
});

test('correct password must be provided to update password', function () {
    $user = User::factory()->create();

    $response = $this
        ->actingAs($user)
        ->from(route('my-profile'))
        ->put(route('user-password.update'), [
            'current_password' => 'wrong-password',
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ]);

    $response
        ->assertSessionHasErrors('current_password')
        ->assertRedirect(route('my-profile'));
});
