<?php

namespace Database\Seeders;

use App\Models\NewProductPage;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class NewProductPageSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function (): void {
            if (NewProductPage::query()->exists()) {
                return;
            }

            $page = NewProductPage::create([
                'name' => 'Tumbler Sedotan',
                'hero_eyebrow' => 'Model demo',
                'hero_title' => 'Tumbler Sedotan 750 mL',
                'product_name' => 'Tumbler Sedotan',
                'hero_description' => 'Model demo 750 mL dengan pilihan warna Pink dan Merah.',
                'price_label' => 'Rp149.000',
                'shop_now_text' => 'Lihat produk',
                'shop_now_url' => route('detail', ['product' => 'tumbler-sedotan'], absolute: false),
                'specifications_text' => 'Lihat pilihan warna',
                'hero_image_url' => '/img/tumbler/sedotan-pink.webp',
                'story_eyebrow' => 'Spesifikasi demo',
                'story_title' => 'Tutup sedotan dan bodi baja nirkarat',
                'story_body' => 'Spesifikasi, harga, dan stok merupakan data contoh untuk katalog pengembangan.',
                'story_image_url' => '/img/tumbler/sedotan-merah.webp',
                'gallery_heading' => 'Pilihan warna',
                'is_active' => true,
            ]);

            $page->galleryImages()->createMany([
                ['image_url' => '/img/tumbler/sedotan-pink.webp', 'alt_text' => 'Ilustrasi demo Tumbler Sedotan Pink', 'sort_order' => 0],
                ['image_url' => '/img/tumbler/sedotan-merah.webp', 'alt_text' => 'Ilustrasi demo Tumbler Sedotan Merah', 'sort_order' => 1],
            ]);
        });
    }
}
