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
            $hero = '/img/tumbler/products/sedotan-01.webp';
            $story = '/img/tumbler/products/studio-01.webp';
            $gallery = [
                ['image_url' => $hero, 'alt_text' => 'Tumbler merah muda dengan sedotan dan gagang', 'sort_order' => 0],
                ['image_url' => $story, 'alt_text' => 'Kumpulan tumbler dengan tutup dan sedotan', 'sort_order' => 1],
            ];
            $demo = NewProductPage::firstWhere('name', 'Tumbler Sedotan');

            if ($demo) {
                $demo->fill([
                    'hero_image_url' => $demo->hero_image_url === '/img/tumbler/sedotan-pink.webp' ? $hero : $demo->hero_image_url,
                    'story_image_url' => $demo->story_image_url === '/img/tumbler/sedotan-merah.webp' ? $story : $demo->story_image_url,
                    'gallery_heading' => $demo->gallery_heading === 'Pilihan warna' ? 'Galeri tumbler sedotan' : $demo->gallery_heading,
                ])->save();

                foreach (['Pink', 'Merah'] as $index => $color) {
                    $legacy = '/img/tumbler/sedotan-'.strtolower($color).'.webp';

                    foreach ($demo->galleryImages()->where('image_url', $legacy)->get() as $image) {
                        $image->update([
                            'image_url' => $gallery[$index]['image_url'],
                            'alt_text' => $image->alt_text === "Ilustrasi demo Tumbler Sedotan {$color}" ? $gallery[$index]['alt_text'] : $image->alt_text,
                        ]);
                    }
                }

                return;
            }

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
                'hero_image_url' => $hero,
                'story_eyebrow' => 'Spesifikasi demo',
                'story_title' => 'Tutup sedotan dan bodi baja nirkarat',
                'story_body' => 'Spesifikasi, harga, dan stok merupakan data contoh untuk katalog pengembangan.',
                'story_image_url' => $story,
                'gallery_heading' => 'Galeri tumbler sedotan',
                'is_active' => true,
            ]);

            $page->galleryImages()->createMany($gallery);
        });
    }
}
