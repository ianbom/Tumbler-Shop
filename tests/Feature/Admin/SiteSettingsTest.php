<?php

use App\Models\SiteSetting;
use App\Models\User;
use App\Services\Admin\SettingManagementService;
use App\Services\Settings\SiteSettingService;
use Database\Seeders\SiteSettingSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Routing\Route;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('opens the store settings from the existing contact settings URL', function () {
    $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);

    $this->actingAs($admin)
        ->get(route('admin.settings.contact'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/settings/index')
            ->where('activeSection', 'store'));
});

it('seeds Tumbler demo settings for Keputih, Sukolilo', function () {
    $this->seed(SiteSettingSeeder::class);

    $values = SiteSetting::query()->pluck('value', 'key')->all();
    $sections = $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]))
        ->get(route('admin.settings.store'))->assertOk()->inertiaProps('sections');
    $fields = collect($sections)->flatMap(fn ($section) => $section['fields'])->pluck('type', 'key');
    expect(SiteSetting::pluck('type', 'key')->sortKeys()->all())->toBe($fields->sortKeys()->all());

    expect($values)->toMatchArray([
        'store_name' => 'Kenkay Drinkware',
        'store_email' => 'halo@kenkay.example.test',
        'store_phone' => '+6280000000000',
        'store_address' => 'Jl. Keputih Raya No. 15, Keputih, Sukolilo, Surabaya, Jawa Timur 60111',
        'origin_district' => 'Sukolilo',
        'store_postal_code' => '60111',
        'store_latitude' => '-7.2938',
        'store_longitude' => '112.8056',
        'shipping_couriers' => 'jne,jnt,sicepat,anteraja',
        'origin_note' => 'Hubungi pengirim sebelum penjemputan',
    ])
        ->and(array_keys($values))->not->toContain(
            'shipper_name', 'shipper_phone', 'whatsapp_number', 'contact_phone', 'origin_address', 'contact_address',
            'origin_biteship_area_id',
        );
});

it('overwrites local settings with canonical demo values', function () {
    SiteSetting::query()->create(['key' => 'whatsapp_number', 'value' => '+6280000000001']);
    SiteSetting::query()->create(['key' => 'store_latitude', 'value' => '-7.2']);

    $this->seed(SiteSettingSeeder::class);

    $settings = app(SiteSettingService::class);

    expect($settings->get('store_phone'))->toBe('+6280000000000')
        ->and($settings->get('store_latitude'))->toBe('-7.2938');
});

it('seeds only base site settings outside local and testing', function () {
    $this->app['env'] = 'production';
    SiteSetting::create(['key' => 'store_name', 'value' => 'Toko Asli']);

    (new SiteSettingSeeder)->run();
    expect(app(SiteSettingService::class)->get('store_name'))->toBe('Toko Asli');

    expect(SiteSetting::query()->pluck('key')->all())->toEqualCanonicalizing([
        'store_name', 'footer_text', 'shipping_couriers', 'payment_expiry_duration', 'payment_service_fee',
    ]);
});

it('resolves legacy identities with canonical values taking precedence', function (string $alias, string $canonical) {
    SiteSetting::query()->create(['key' => $alias, 'value' => 'Legacy', 'type' => 'string']);
    $settings = app(SiteSettingService::class);

    expect($settings->get($canonical))->toBe('Legacy')
        ->and($settings->get($alias))->toBe('Legacy');

    SiteSetting::query()->create(['key' => $canonical, 'value' => 'Canonical', 'type' => 'string']);

    expect($settings->get($alias))->toBe('Canonical');

    SiteSetting::query()->where('key', $canonical)->update(['value' => null]);

    expect($settings->get($alias))->toBeNull();
})->with([
    ['shipper_name', 'store_name'],
    ['shipper_phone', 'store_phone'],
    ['whatsapp_number', 'store_phone'],
    ['contact_phone', 'store_phone'],
    ['origin_address', 'store_address'],
    ['contact_address', 'store_address'],
]);

it('shows each identity once and prefills legacy data', function () {
    SiteSetting::query()->create(['key' => 'shipper_phone', 'value' => '6285780645938', 'type' => 'string']);
    $request = Request::create('/admin/settings');
    $route = new Route('GET', '/admin/settings', fn () => null);
    $route->bind($request);
    $request->setRouteResolver(fn () => $route);
    $data = app(SettingManagementService::class)->indexData($request);
    $keys = collect($data['sections'])->flatMap(fn (array $section) => $section['fields'])->pluck('key')->all();

    expect($keys)->toContain('store_name', 'store_phone', 'store_address', 'contact_maps_url')
        ->not->toContain('shipper_name', 'shipper_phone', 'whatsapp_number', 'contact_phone', 'origin_address', 'contact_address')
        ->and($data['values']['store_phone'])->toBe('6285780645938');
});

it('accepts legacy submissions but saves only canonical identities', function () {
    $admin = User::factory()->create(['role' => 'admin', 'is_active' => true]);

    $this->actingAs($admin)->put(route('admin.settings.update'), [
        'shipper_name' => 'AxeGear',
        'shipper_phone' => '6285780645938',
        'origin_address' => 'Bavva',
    ])->assertSessionHasNoErrors()->assertRedirect();

    expect(SiteSetting::query()->pluck('value', 'key')->all())->toBe([
        'store_name' => 'AxeGear',
        'store_phone' => '6285780645938',
        'store_address' => 'Bavva',
    ]);

    $this->put(route('admin.settings.update'), [
        'store_phone' => '628111111111',
        'whatsapp_number' => '628222222222',
    ])->assertSessionHasNoErrors()->assertRedirect();

    expect(app(SiteSettingService::class)->get('shipper_phone'))->toBe('628111111111')
        ->and(app(SiteSettingService::class)->get('store_name'))->toBe('AxeGear');

    $this->put(route('admin.settings.update'), ['store_phone' => null, 'shipper_phone' => '628333333333'])
        ->assertSessionHasNoErrors()->assertRedirect();

    expect(app(SiteSettingService::class)->get('shipper_phone'))->toBeNull();

    $this->put(route('admin.settings.update'), ['shipper_phone' => str_repeat('1', 31)])
        ->assertSessionHasErrors('store_phone');

    expect(app(SiteSettingService::class)->get('store_phone'))->toBeNull();
});
