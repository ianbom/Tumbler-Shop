<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

class SiteSettingSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            'store_name' => ['Tumbler', 'string'],
            'footer_text' => ['Tumbler · Botol minum untuk sehari-hari', 'text'],
            'shipping_couriers' => ['jnt,jne', 'string'],
            'payment_expiry_duration' => ['1440', 'integer'],
            'payment_service_fee' => ['0', 'integer'],
        ] as $key => [$value, $type]) {
            SiteSetting::firstOrCreate(['key' => $key], ['value' => $value, 'type' => $type]);
        }
    }
}
