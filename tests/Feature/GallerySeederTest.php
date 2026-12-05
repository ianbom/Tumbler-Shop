<?php

use App\Models\GalleryCategory;
use App\Models\GalleryImage;
use Database\Seeders\GallerySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('seeds Tumbler gallery categories and images', function () {
    $this->seed(GallerySeeder::class);

    expect(GalleryCategory::query()->count())->toBe(3)
        ->and(GalleryImage::query()->count())->toBe(3)
        ->and(GalleryImage::query()->firstOrFail()->categories)->not->toBeEmpty();
});
