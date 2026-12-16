<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use App\Services\Settings\SiteSettingService;
use Illuminate\Database\Seeder;

class SiteSettingSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            'store_name' => ['Tumbler', 'string'],
            'footer_text' => ['Tumbler · Botol minum untuk sehari-hari', 'text'],
            'shipping_couriers' => ['jnt,jne', 'string'],
            'payment_expiry_duration' => ['1440', 'integer'],
            'payment_service_fee' => ['0', 'integer'],
        ];

        if (app()->environment('local', 'testing')) {
            $settings += [
                'store_email' => ['halo@tumbler.example.test', 'string'],
                'store_phone' => ['+6280000000000', 'string'],
                'store_address' => ['Keputih, Sukolilo, Surabaya, Jawa Timur 60111', 'string'],
                'business_hours' => ['Senin-Sabtu, 09.00-17.00 WIB', 'string'],
                'contact_maps_url' => ['https://www.google.com/maps/search/?api=1&query=Keputih%2C+Sukolilo%2C+Surabaya', 'string'],
                'instagram_url' => ['https://www.instagram.com/', 'string'],
                'tiktok_url' => ['https://www.tiktok.com/', 'string'],
                'origin_province' => ['Jawa Timur', 'string'],
                'origin_city' => ['Surabaya', 'string'],
                'origin_district' => ['Sukolilo', 'string'],
                'store_postal_code' => ['60111', 'string'],
                'store_latitude' => ['-7.2938', 'string'],
                'store_longitude' => ['112.8056', 'string'],
            ];
        }

        $existing = SiteSettingService::canonicalize(SiteSetting::query()->pluck('value', 'key')->all());

        foreach (array_diff_key($settings, $existing) as $key => [$value, $type]) {
            SiteSetting::firstOrCreate(['key' => $key], ['value' => $value, 'type' => $type]);
        }
    }
}
