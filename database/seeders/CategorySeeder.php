<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'tumbler-tutup-putar' => 'Tumbler Tutup Putar',
            'tumbler-sedotan' => 'Tumbler Sedotan',
            'tumbler-tutup-flip' => 'Tumbler Tutup Flip',
            'tumbler-olahraga' => 'Tumbler Olahraga',
            'tumbler-mug' => 'Tumbler Mug',
            'tumbler-termos' => 'Tumbler Termos',
        ];

        foreach ($categories as $slug => $name) {
            $image = "/img/tumbler/categories/{$slug}.webp";
            $category = Category::withTrashed()->firstOrCreate(['slug' => $slug], [
                'name' => $name,
                'image_url' => $image,
                'is_active' => true,
            ]);

            if ($category->image_url === null && ! $category->trashed()) {
                Category::whereKey($category->id)->whereNull('image_url')->update(['image_url' => $image]);
            }
        }
    }
}
