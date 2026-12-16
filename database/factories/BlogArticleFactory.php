<?php

namespace Database\Factories;

use App\Models\BlogArticle;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<BlogArticle> */
class BlogArticleFactory extends Factory
{
    protected $model = BlogArticle::class;

    public function definition(): array
    {
        $title = fake()->sentence(6);

        return [
            'title' => $title,
            'slug' => Str::slug($title).'-'.fake()->unique()->numberBetween(1, 9999),
            'category' => 'Panduan tumbler',
            'author_name' => 'Redaksi Tumbler',
            'excerpt' => fake()->sentence(18),
            'intro' => fake()->paragraph(),
            'sections' => [['heading' => 'Panduan perawatan', 'paragraphs' => [fake()->paragraph()]]],
            'quote' => fake()->sentence(10),
            'tips' => [fake()->sentence(8), fake()->sentence(8)],
            'conclusion' => fake()->paragraph(),
            'image_url' => '/img/tumbler/harian-putih.webp',
            'reading_minutes' => fake()->numberBetween(3, 8),
            'published_at' => now()->toDateString(),
            'is_published' => true,
        ];
    }
}
