<?php

namespace Database\Seeders;

use App\Models\BlogArticle;
use Illuminate\Database\Seeder;

class BlogArticleSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            'memilih-kapasitas-tumbler' => [
                'Memilih kapasitas tumbler',
                'Bandingkan kapasitas dengan kebutuhan minum dan ruang yang tersedia di tas.',
                'Cek berat tumbler saat diisi serta tinggi botol sebelum dibawa bepergian.',
                '/img/tumbler/harian-putih.webp',
                '/img/tumbler/products/metro-01.webp',
            ],
            'merawat-tumbler' => [
                'Merawat tumbler setelah digunakan',
                'Kosongkan dan bersihkan tumbler setelah digunakan.',
                'Ikuti petunjuk perawatan model, termasuk cara membersihkan tutup dan melepas sedotan.',
                '/img/tumbler/sedotan-pink.webp',
                '/img/tumbler/products/sedotan-02.webp',
            ],
        ] as $slug => [$title, $intro, $tip, $legacy, $image]) {
            $article = BlogArticle::firstOrCreate(['slug' => $slug], [
                'title' => $title,
                'category' => 'Panduan tumbler',
                'author_name' => 'Redaksi Tumbler',
                'excerpt' => $intro,
                'intro' => $intro,
                'sections' => [['heading' => 'Yang perlu diperhatikan', 'paragraphs' => [$tip]]],
                'tips' => [],
                'image_url' => $image,
                'reading_minutes' => 1,
                'published_at' => today(),
                'is_published' => true,
            ]);

            if ($article->image_url === $legacy) {
                $article->update(['image_url' => $image]);
            }
        }
    }
}
