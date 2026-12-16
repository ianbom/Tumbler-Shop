<?php

use App\Models\AdminActivityLog;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);
    $this->actingAs($this->admin);
});

it('shows only the signed-in account and allowlisted settings', function () {
    SiteSetting::create(['key' => 'secret', 'value' => 'private']);
    $this->get('/admin/settings')->assertInertia(fn (Assert $page) => $page
        ->component('admin/settings/index')->missing('shop')->missing('auth')->missing('orders')->missing('products')->where('activeSection', 'account')
        ->where('account.email', $this->admin->email)->missing('account.password')
        ->missing('account.two_factor_secret')->missing('values.secret'));
    foreach (['store', 'shipping', 'payment'] as $section) {
        $this->get('/admin/settings/'.$section)->assertInertia(fn (Assert $page) => $page->where('activeSection', $section));
    }
});

it('updates the profile and password together and never audits credentials', function () {
    $profile = ['name' => 'Test Admin', 'phone' => '08123456789', 'email' => $this->admin->email];
    $password = ['password' => 'Changed-password-980!', 'password_confirmation' => 'Changed-password-980!'];
    $this->post('/admin/settings/account', $profile + $password + ['current_password' => 'incorrect'])
        ->assertSessionHasErrors('current_password');
    expect($this->admin->refresh()->name)->not->toBe('Test Admin');
    $this->post('/admin/settings/account', $profile + ['current_password' => 'password', 'password' => 'Changed-password-980!', 'password_confirmation' => 'mismatch'])
        ->assertSessionHasErrors('password');
    $this->post('/admin/settings/account', $profile + $password + ['current_password' => 'password', 'role' => 'customer'])
        ->assertSessionHasNoErrors()->assertRedirect('/admin/settings');
    expect($this->admin->refresh()->name)->toBe('Test Admin')
        ->and($this->admin->role)->toBe('admin')
        ->and(Hash::check($password['password'], $this->admin->password))->toBeTrue();
    $logs = AdminActivityLog::where('reference_type', 'admin.settings.account')->get();
    expect($logs)->not->toBeEmpty();
    foreach ($logs as $log) {
        expect($log->new_values)->not->toHaveKeys(['current_password', 'password', 'password_confirmation']);
    }
});

it('protects email changes and clears verification on a new email', function () {
    $data = ['name' => 'Account', 'email' => 'new-address@example.test'];
    $this->post('/admin/settings/account', $data)->assertSessionHasErrors('current_password');
    $this->post('/admin/settings/account', $data + ['current_password' => 'password'])->assertSessionHasNoErrors();
    expect($this->admin->refresh()->email_verified_at)->toBeNull();
    $this->post('/admin/settings/account', $data + ['password' => 'New-password-456!', 'password_confirmation' => 'New-password-456!', 'current_password' => 'password'])->assertSessionHasErrors('password');
});

it('stores and removes the admin avatar', function () {
    Storage::fake('public');
    $data = ['name' => 'Account', 'email' => $this->admin->email];
    $this->post('/admin/settings/account', $data + ['avatar_url' => UploadedFile::fake()->image('test.jpg')])->assertSessionHasNoErrors();
    $path = str($this->admin->refresh()->avatar_url)->after('/storage/')->toString();
    Storage::disk('public')->assertExists($path);
    $this->post('/admin/settings/account', $data + ['remove_avatar' => 1])->assertSessionHasNoErrors();
    expect($this->admin->refresh()->avatar_url)->toBeNull();
    Storage::disk('public')->assertMissing($path);
});

it('persists payment and shipping independently and rejects invalid inputs', function () {
    $this->put('/admin/settings', ['payment_expiry_duration' => 45, 'payment_service_fee' => 2500, 'secret' => 'ignore'])->assertSessionHasNoErrors();
    $this->put('/admin/settings', ['store_postal_code' => '60111', 'store_latitude' => -7.25, 'store_longitude' => 112.75, 'origin_city' => 'Surabaya'])->assertSessionHasNoErrors();
    $this->put('/admin/settings', ['payment_expiry_duration' => 0, 'payment_service_fee' => -2, 'store_latitude' => 91, 'store_longitude' => 181, 'store_postal_code' => 'abcd'])
        ->assertSessionHasErrors(['payment_expiry_duration', 'payment_service_fee', 'store_latitude', 'store_longitude', 'store_postal_code']);
    $this->put('/admin/settings', ['store_latitude' => -7])->assertSessionHasErrors('store_longitude');
    expect(SiteSetting::pluck('value', 'key')->all())->toMatchArray([
        'payment_expiry_duration' => '45', 'payment_service_fee' => '2500', 'store_latitude' => '-7.25', 'origin_city' => 'Surabaya',
    ])->not->toHaveKey('secret');
});

it('matches only exact Biteship postal codes and handles provider unavailability', function () {
    config(['services.biteship.api_key' => 'test']);
    $area = ['id' => 'area', 'postal_code' => 60111, 'administrative_division_level_1_name' => 'Jawa Timur', 'administrative_division_level_2_name' => 'Surabaya', 'administrative_division_level_3_name' => 'Sukolilo'];
    Http::fake(['https://api.biteship.com/v1/maps/areas*' => Http::sequence()
        ->push(['areas' => [$area, $area, ['postal_code' => 60112] + $area]])->whenEmpty(Http::response([], 503))]);
    $this->getJson('/admin/settings/areas?postal_code=12')->assertUnprocessable();
    Http::assertNothingSent();
    $this->getJson('/admin/settings/areas?postal_code=60111')->assertOk()->assertJsonCount(1, 'areas')
        ->assertJsonPath('areas.0.origin_province', 'Jawa Timur')->assertJsonPath('areas.0.origin_city', 'Surabaya')
        ->assertJsonPath('areas.0.origin_district', 'Sukolilo');
    Http::assertSent(fn ($request) => $request['input'] === '60111' && $request['countries'] === 'ID');
    $this->getJson('/admin/settings/areas?postal_code=60111')->assertStatus(503);
});

it('blocks non-admin and inactive settings access', function () {
    foreach ([['customer', true], ['admin', false]] as [$role,$active]) {
        $this->actingAs(User::factory()->create(['role' => $role, 'is_active' => $active]));
        $this->get('/admin/settings')->assertForbidden();
        $this->getJson('/admin/settings/areas?postal_code=60111')->assertForbidden();
        $this->put('/admin/settings', ['store_name' => 'Denied'])->assertForbidden();
        $this->post('/admin/settings/account')->assertForbidden();
    }
});
