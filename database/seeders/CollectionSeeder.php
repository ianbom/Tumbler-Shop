<?php

namespace Database\Seeders;

use App\Models\Collection;
use Illuminate\Database\Seeder;

class CollectionSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['sehari-hari' => 'Sehari-hari', 'bepergian' => 'Bepergian'] as $slug => $name) {
            Collection::withTrashed()->firstOrCreate(['slug' => $slug], [
                'name' => $name,
                'banner_desktop_url' => '/img/tumbler/hero.webp',
                'is_featured' => true,
                'is_active' => true,
            ]);
        }
    }
}
