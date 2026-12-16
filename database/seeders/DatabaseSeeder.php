<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(fn () => $this->call([
            ProductSeeder::class,
            FlashSaleSeeder::class,
            BannerSeeder::class,
            GallerySeeder::class,
            NewProductPageSeeder::class,
            BlogArticleSeeder::class,
            PageSeeder::class,
            SiteSettingSeeder::class,
            UserSeeder::class,
        ]));
    }
}
