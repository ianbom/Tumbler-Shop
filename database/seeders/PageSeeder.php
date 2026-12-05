<?php

namespace Database\Seeders;

use App\Models\Page;
use Illuminate\Database\Seeder;

class PageSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            'privacy-policy' => ['Kebijakan Privasi', 'policy', 'Informasi tentang penggunaan data akun dan pesanan.'],
            'no-return-policy' => ['Kebijakan Pengembalian', 'policy', 'Informasi tentang pengembalian dan bantuan terkait pesanan.'],
            'shipping-policy' => ['Kebijakan Pengiriman', 'policy', 'Informasi tentang tarif dan status pengiriman.'],
            'terms-conditions' => ['Syarat dan Ketentuan', 'policy', 'Informasi tentang pemesanan dan pembayaran.'],
            'about-us' => ['Tentang Tumbler', 'about', 'Tumbler adalah katalog demo botol minum dengan pilihan warna dan kapasitas.'],
            'faq' => ['Pertanyaan Umum', 'faq', 'Lihat pilihan warna, kapasitas, harga dan stok pada halaman produk.'],
            'care-guide' => ['Panduan Perawatan', 'guide', 'Bersihkan botol dan tutup sesuai petunjuk model. Keringkan sebelum disimpan.'],
            'size-guide' => ['Panduan Kapasitas', 'guide', 'Kapasitas ditampilkan dalam mililiter (mL) pada halaman produk.'],
        ] as $slug => [$title, $type, $description]) {
            $content = $type === 'policy'
                ? '<p>'.e($description).' Lihat ketentuan yang berlaku pada halaman kebijakan Tumbler.</p><p><a href="'.e(url($slug)).'">'.e($title).'</a></p>'
                : '<p>'.e($description).'</p>';

            Page::firstOrCreate(['slug' => $slug], [
                'title' => $title,
                'type' => $type,
                'content' => $content,
                'meta_title' => "{$title} · Tumbler",
                'meta_description' => $description,
                'is_active' => true,
            ]);
        }
    }
}
