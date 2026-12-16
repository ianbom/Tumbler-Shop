<?php

namespace Database\Seeders;

use App\Models\AdminActivityLog;
use App\Models\FlashSale;
use Illuminate\Database\Seeder;

class FlashSaleSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local', 'testing') || FlashSale::query()->exists()
            || AdminActivityLog::where('reference_type', 'admin.flash-sales.destroy')->exists()) {
            return;
        }

        $products = FlashSale::availableProducts()
            ->whereIn('sku', ['TMB-HARIAN', 'TMB-SIP', 'TMB-FLIP-GO', 'TMB-SPRINT', 'TMB-DESK', 'TMB-SUMMIT'])
            ->orderBy('id')->get(['id as product_id']);

        FlashSale::query()->fillAndInsert($products->toArray());
    }
}
