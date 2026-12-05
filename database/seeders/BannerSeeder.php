<?php

namespace Database\Seeders;

use App\Models\Banner;
use Illuminate\Database\Seeder;

class BannerSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['homepage' => 'Temukan tumbler untuk rutinitasmu', 'collection' => 'Koleksi Demo Tumbler'] as $placement => $title) {
            Banner::firstOrCreate(['placement' => $placement, 'sort_order' => 10], [
                'title' => $title,
                'subtitle' => 'Jelajahi model, warna, dan kapasitas dalam katalog demo.',
                'image_desktop_url' => '/img/tumbler/hero.webp',
                'image_mobile_url' => '/img/tumbler/hero.webp',
                'button_text' => 'Lihat katalog',
                'button_url' => route('list', absolute: false),
                'is_active' => true,
            ]);
        }
    }
}
