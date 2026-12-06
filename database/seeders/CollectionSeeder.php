<?php

namespace Database\Seeders;

use App\Models\Collection;
use Illuminate\Database\Seeder;

class CollectionSeeder extends Seeder
{
    public function run(): void
    {
        $collections = [
            'sehari-hari' => ['Sehari-hari', '/img/tumbler/site/collection-daily.webp'],
            'bepergian' => ['Bepergian', '/img/tumbler/site/collection-travel.webp'],
        ];

        foreach ($collections as $slug => [$name, $image]) {
            $collection = Collection::withTrashed()->firstOrCreate(['slug' => $slug], [
                'name' => $name,
                'banner_desktop_url' => $image,
                'banner_mobile_url' => $image,
                'is_featured' => true,
                'is_active' => true,
            ]);

            if (! $collection->trashed() && $collection->banner_desktop_url === '/img/tumbler/hero.webp') {
                $collection->update([
                    'banner_desktop_url' => $image,
                    'banner_mobile_url' => $collection->banner_mobile_url ?? $image,
                ]);
            }
        }
    }
}
