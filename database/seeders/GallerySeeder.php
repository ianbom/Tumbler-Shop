<?php

namespace Database\Seeders;

use App\Models\GalleryCategory;
use App\Models\GalleryImage;
use Illuminate\Database\Seeder;

class GallerySeeder extends Seeder
{
    public function run(): void
    {
        foreach (['harian' => 'putih', 'sedotan' => 'pink', 'travel' => 'merah'] as $model => $color) {
            $category = GalleryCategory::firstOrCreate(['slug' => $model], ['name' => ucfirst($model), 'is_active' => true]);
            $image = GalleryImage::firstOrCreate(['image_url' => "/img/tumbler/{$model}-{$color}.webp"], [
                'alt_text' => "Ilustrasi demo Tumbler {$model} {$color}",
                'is_active' => true,
            ]);

            if ($image->wasRecentlyCreated) {
                $image->categories()->attach($category->id);
            }
        }
    }
}
