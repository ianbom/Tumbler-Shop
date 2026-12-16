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
            'footer_text' => ['Tumbler · Botol minum untuk sehari-hari', 'string'],
            'shipping_couriers' => ['jnt,jne', 'string'],
            'payment_expiry_duration' => ['1440', 'number'],
            'payment_service_fee' => ['0', 'number'],
        ];

        if (app()->environment('local', 'testing')) {
            $settings = [
                'store_name' => ['Kenkay Drinkware', 'string'],
                'footer_text' => ['Kenkay Drinkware · Teman minum setiap hari', 'string'],
                'shipping_couriers' => ['jne,jnt,sicepat,anteraja', 'string'],
                'origin_note' => ['Hubungi pengirim sebelum penjemputan', 'string'],
                'store_email' => ['halo@kenkay.example.test', 'string'],
                'store_phone' => ['+6280000000000', 'string'],
                'store_address' => ['Jl. Keputih Raya No. 15, Keputih, Sukolilo, Surabaya, Jawa Timur 60111', 'string'],
                'business_hours' => ['Senin-Sabtu, 09.00-17.00 WIB', 'string'],
                'contact_maps_url' => ['https://www.google.com/maps/search/?api=1&query=Keputih%2C+Sukolilo%2C+Surabaya', 'string'],
                'instagram_url' => ['https://www.instagram.com/kenkay.demo/', 'string'],
                'tiktok_url' => ['https://www.tiktok.com/@kenkay.demo', 'string'],
                'origin_province' => ['Jawa Timur', 'string'],
                'origin_city' => ['Surabaya', 'string'],
                'origin_district' => ['Sukolilo', 'string'],
                'store_postal_code' => ['60111', 'string'],
                'store_latitude' => ['-7.2938', 'string'],
                'store_longitude' => ['112.8056', 'string'],
            ] + $settings;

            foreach ($settings as $key => [$value, $type]) {
                SiteSetting::updateOrCreate(['key' => $key], ['value' => $value, 'type' => $type]);
            }

            return;
        }

        $existing = SiteSettingService::canonicalize(SiteSetting::query()->pluck('value', 'key')->all());

        foreach (array_diff_key($settings, $existing) as $key => [$value, $type]) {
            SiteSetting::firstOrCreate(['key' => $key], ['value' => $value, 'type' => $type]);
        }
    }
}
