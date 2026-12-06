<?php

namespace Database\Seeders;

use App\Models\GalleryCategory;
use App\Models\GalleryImage;
use Illuminate\Database\Seeder;

class GallerySeeder extends Seeder
{
    public function run(): void
    {
        $photos = [
            'harian' => ['putih', '/img/tumbler/products/harian-01.webp', 'Botol minum ungu di meja kerja'],
            'sedotan' => ['pink', '/img/tumbler/products/sedotan-01.webp', 'Tumbler merah muda dengan sedotan dan gagang'],
            'travel' => ['merah', '/img/tumbler/products/travel-02.webp', 'Botol minum di luar ruangan'],
        ];

        foreach ($photos as $model => [$color, $path, $alt]) {
            $category = GalleryCategory::firstOrCreate(['slug' => $model], ['name' => ucfirst($model), 'is_active' => true]);
            $legacy = "/img/tumbler/{$model}-{$color}.webp";
            $image = GalleryImage::firstWhere('image_url', $legacy)
                ?? GalleryImage::firstOrCreate(['image_url' => $path], ['alt_text' => $alt, 'is_active' => true]);

            if ($image->image_url === $legacy) {
                $image->update([
                    'image_url' => $path,
                    'alt_text' => $image->alt_text === "Ilustrasi demo Tumbler {$model} {$color}" ? $alt : $image->alt_text,
                ]);
            }

            if ($image->wasRecentlyCreated) {
                $image->categories()->attach($category->id);
            }
        }
    }
}
