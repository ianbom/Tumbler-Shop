<?php

namespace Database\Seeders;

use App\Models\Banner;
use Illuminate\Database\Seeder;

class BannerSeeder extends Seeder
{
    public function run(): void
    {
        $banners = [
            'homepage' => ['Temukan tumbler untuk rutinitasmu', '/img/tumbler/hero.webp', '/img/tumbler/site/hero-mobile.webp'],
            'collection' => ['Koleksi Demo Tumbler', '/img/tumbler/site/gallery.webp', '/img/tumbler/site/gallery.webp'],
        ];

        foreach ($banners as $placement => [$title, $desktop, $mobile]) {
            $banner = Banner::firstOrCreate(['placement' => $placement, 'sort_order' => 10], [
                'title' => $title,
                'subtitle' => 'Jelajahi model, warna, dan kapasitas dalam katalog demo.',
                'image_desktop_url' => $desktop,
                'image_mobile_url' => $mobile,
                'button_text' => 'Lihat katalog',
                'button_url' => route('list', absolute: false),
                'is_active' => true,
            ]);

            $banner->fill([
                'image_desktop_url' => $banner->image_desktop_url === '/img/tumbler/hero.webp' ? $desktop : $banner->image_desktop_url,
                'image_mobile_url' => $banner->image_mobile_url === '/img/tumbler/hero.webp' ? $mobile : $banner->image_mobile_url,
            ])->save();
        }
    }
}
