<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Collection;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function (): void {
            $this->call([CategorySeeder::class, CollectionSeeder::class]);
            $categories = Category::where('is_active', true)->pluck('id', 'slug');
            $collections = Collection::where('is_active', true)->pluck('id', 'slug');

            $models = [
                ['Harian', 'tumbler-tutup-putar', 'sehari-hari', 'Botol dengan tutup putar untuk dibawa setiap hari.', 119_000, 99_000, [500, 750], ['Putih', 'Pink']],
                ['Travel', 'tumbler-tutup-putar', 'bepergian', 'Botol bertutup putar untuk perjalanan dan aktivitas luar ruang.', 169_000, null, [750, 1000], ['Putih', 'Merah']],
                ['Metro', 'tumbler-tutup-putar', 'sehari-hari', 'Botol ramping bertutup putar untuk tas kerja.', 129_000, null, [500, 750], ['Putih', 'Pink']],
                ['Sedotan', 'tumbler-sedotan', 'sehari-hari', 'Gelas dengan sedotan pakai ulang untuk minuman dingin.', 149_000, null, [750], ['Pink', 'Merah']],
                ['Sip', 'tumbler-sedotan', 'sehari-hari', 'Tumbler bersedotan untuk es teh dan minuman buah.', 139_000, 119_000, [500, 750], ['Putih', 'Pink']],
                ['Studio', 'tumbler-sedotan', 'sehari-hari', 'Gelas bersedotan dengan bukaan lebar untuk es batu.', 159_000, null, [500, 750], ['Putih', 'Pink']],
                ['Flip Go', 'tumbler-tutup-flip', 'bepergian', 'Botol dengan tutup engsel untuk minum saat bepergian.', 139_000, null, [500, 750], ['Putih', 'Pink']],
                ['Flip Urban', 'tumbler-tutup-flip', 'sehari-hari', 'Tumbler tutup flip untuk perjalanan ke sekolah dan kantor.', 149_000, null, [500, 750], ['Putih', 'Pink']],
                ['Flip Compact', 'tumbler-tutup-flip', 'sehari-hari', 'Botol tutup flip ringkas yang mudah disimpan di tas.', 119_000, null, [500, 750], ['Putih', 'Pink']],
                ['Sprint', 'tumbler-olahraga', 'bepergian', 'Botol olahraga dengan cerat untuk jeda latihan.', 139_000, null, [500, 750], ['Putih', 'Merah']],
                ['Trek', 'tumbler-olahraga', 'bepergian', 'Botol minum berkapasitas besar untuk aktivitas luar ruang.', 159_000, null, [750, 1000], ['Putih', 'Merah']],
                ['Active', 'tumbler-olahraga', 'bepergian', 'Botol olahraga untuk sesi bersepeda dan kebugaran.', 149_000, null, [500, 750], ['Putih', 'Merah']],
                ['Desk', 'tumbler-mug', 'sehari-hari', 'Mug bertutup untuk kopi atau teh di meja kerja.', 129_000, null, [500, 750], ['Putih', 'Pink']],
                ['Commuter', 'tumbler-mug', 'bepergian', 'Mug perjalanan untuk membawa minuman ke kantor.', 149_000, null, [500, 750], ['Putih', 'Pink']],
                ['Brew', 'tumbler-mug', 'sehari-hari', 'Mug kopi untuk menemani sarapan dan waktu istirahat.', 139_000, null, [500, 750], ['Putih', 'Pink']],
                ['Thermal', 'tumbler-termos', 'bepergian', 'Termos untuk menyimpan minuman panas dan dingin.', 189_000, null, [750, 1000], ['Putih', 'Merah']],
                ['Summit', 'tumbler-termos', 'bepergian', 'Termos berkapasitas besar untuk perjalanan panjang.', 199_000, 179_000, [750, 1000], ['Putih', 'Merah']],
                ['Camp', 'tumbler-termos', 'bepergian', 'Termos untuk menyajikan minuman saat berkemah.', 179_000, null, [750, 1000], ['Putih', 'Merah']],
            ];
            $featured = ['Harian', 'Sedotan', 'Travel', 'Flip Go', 'Sprint', 'Desk', 'Thermal'];
            $newArrivals = ['Sedotan', 'Metro', 'Flip Urban', 'Brew', 'Camp'];
            $colorHex = ['Putih' => '#FFFFFF', 'Pink' => '#F4A9BE', 'Merah' => '#B91C3C'];

            foreach ($models as [$model, $category, $collection, $description, $price, $sale, $capacities, $colors]) {
                if (! isset($categories[$category], $collections[$collection])) {
                    continue;
                }

                $slug = Str::slug($model);
                $sku = 'TMB-'.Str::upper($slug);
                $legacy = in_array($model, ['Harian', 'Sedotan', 'Travel'], true);
                $photos = ["/img/tumbler/products/{$slug}-01.webp"];
                if ($legacy) {
                    $photos[] = "/img/tumbler/products/{$slug}-02.webp";
                }

                $productSlug = 'tumbler-'.$slug;
                $product = Product::withTrashed()->where('slug', $productSlug)->orWhere('sku', $sku)->first()
                    ?? Product::withTrashed()->firstOrCreate(['slug' => $productSlug], [
                        'category_id' => $categories[$category],
                        'name' => 'Tumbler '.$model,
                        'sku' => $sku,
                        'description' => "{$description} Harga, stok, dan spesifikasi adalah data demo. Foto menampilkan produk sejenis.",
                        'status' => 'published',
                        'is_featured' => in_array($model, $featured, true),
                        'is_new_arrival' => in_array($model, $newArrivals, true),
                        'is_best_seller' => $model === 'Harian',
                    ]);

                if (! $product->wasRecentlyCreated) {
                    if ($legacy && ! $product->trashed() && $product->sku === $sku) {
                        $this->refreshLegacyPhotos($product, $slug, $model, $colors, $photos, $capacities);
                    }

                    continue;
                }

                $product->collections()->attach($collections[$collection]);

                foreach ($photos as $index => $photo) {
                    $product->images()->create([
                        'image_url' => $photo,
                        'alt_text' => "Foto referensi Tumbler {$model}",
                        'sort_order' => $index,
                        'is_primary' => $index === 0,
                    ]);
                }

                foreach ($colors as $color) {
                    foreach ($capacities as $capacity) {
                        $product->variants()->create([
                            'sku' => "{$sku}-{$capacity}-".Str::upper($color),
                            'color_name' => $color,
                            'color_hex' => $colorHex[$color],
                            'size' => "{$capacity} mL",
                            'regular_price' => $price + ($capacity > $capacities[0] ? 20_000 : 0),
                            'sale_price' => $sale === null ? null : $sale + ($capacity > $capacities[0] ? 20_000 : 0),
                            'stock' => $model === 'Harian' && $capacity === 750 && $color === 'Pink' ? 0 : 12,
                            'is_active' => true,
                            ...$this->packageDimensions($capacity),
                        ]);
                    }
                }
            }
        });
    }

    private function refreshLegacyPhotos(Product $product, string $slug, string $model, array $colors, array $photos, array $capacities): void
    {
        foreach ($colors as $index => $color) {
            $oldPhoto = "/img/tumbler/{$slug}-".Str::lower($color).'.webp';
            $oldAlt = "Ilustrasi demo Tumbler {$model} warna {$color}";

            foreach ($product->images()->where('image_url', $oldPhoto)->get() as $image) {
                $image->update([
                    'image_url' => $photos[$index],
                    'alt_text' => $image->alt_text === $oldAlt ? "Foto referensi Tumbler {$model}" : $image->alt_text,
                ]);
            }

            $legacySkus = array_map(fn (int $capacity) => "{$product->sku}-{$capacity}-".Str::upper($color), $capacities);
            $product->variants()->whereIn('sku', $legacySkus)->where('image_url', $oldPhoto)->update(['image_url' => null]);
        }
    }

    private function packageDimensions(int $capacity): array
    {
        return match ($capacity) {
            500 => ['weight' => 320, 'length' => 9, 'width' => 9, 'height' => 23],
            750 => ['weight' => 410, 'length' => 10, 'width' => 10, 'height' => 27],
            1000 => ['weight' => 520, 'length' => 11, 'width' => 11, 'height' => 31],
        };
    }
}
