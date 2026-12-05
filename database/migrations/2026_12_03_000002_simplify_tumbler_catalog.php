<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('product_variants')->whereNull('regular_price')->whereNull('sale_price')->update([
            'regular_price' => DB::raw('(select products.regular_price from products where products.id = product_variants.product_id)'),
            'sale_price' => DB::raw('(select products.sale_price from products where products.id = product_variants.product_id)'),
        ]);

        DB::table('product_variants')->whereNull('regular_price')->whereNotNull('sale_price')->update([
            'regular_price' => DB::raw('sale_price'),
        ]);

        Schema::dropIfExists('product_reviews');

        Schema::table('products', function (Blueprint $table): void {
            $table->dropIndex(['brand_name']);
            $table->dropIndex(['product_line']);
            $table->dropColumn([
                'brand_name', 'product_line', 'style_name', 'regular_price',
                'sale_price', 'short_description', 'weight', 'length', 'width', 'height',
            ]);
        });

        Schema::table('product_variants', function (Blueprint $table): void {
            $table->dropIndex(['package_type']);
            $table->dropColumn(['variant_name', 'package_type']);
        });
    }

    public function down(): void
    {
        throw new RuntimeException('Kolom katalog dan tabel ulasan yang dihapus hanya dapat dipulihkan dari cadangan lama.');
    }
};
