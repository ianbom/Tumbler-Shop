<?php

use App\Models\BlogArticle;
use Database\Seeders\BlogArticleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('seeds Tumbler articles', function () {
    $this->seed(BlogArticleSeeder::class);

    expect(BlogArticle::query()->count())->toBe(2)
        ->and(BlogArticle::query()->where('slug', 'memilih-kapasitas-tumbler')->exists())->toBeTrue();
});
