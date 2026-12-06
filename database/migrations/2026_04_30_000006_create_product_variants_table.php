<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_variants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->string('sku', 100)->unique();
            $table->string('color_name', 100)->nullable();
            $table->string('color_hex', 20)->nullable();
            $table->string('size', 100)->nullable();
            $table->decimal('regular_price', 15, 2)->nullable();
            $table->decimal('sale_price', 15, 2)->nullable();
            $table->integer('stock')->default(0);
            $table->integer('reserved_stock')->default(0);
            $table->integer('weight')->nullable();
            $table->integer('length')->nullable();
            $table->integer('width')->nullable();
            $table->integer('height')->nullable();
            $table->text('image_url')->nullable();
            $table->boolean('is_active')->default(true);
            $table->softDeletes();
            $table->timestamps();

            $table->index('product_id');
            $table->index('sku');
            $table->index('color_name');
            $table->index('size');
            $table->index('is_active');
        });

        if (in_array(DB::getDriverName(), ['mysql', 'mariadb', 'pgsql'], true)) {
            DB::statement('ALTER TABLE product_variants ADD CONSTRAINT product_variants_stock_non_negative CHECK (stock >= 0)');
            DB::statement('ALTER TABLE product_variants ADD CONSTRAINT product_variants_reserved_stock_non_negative CHECK (reserved_stock >= 0)');
            DB::statement('ALTER TABLE product_variants ADD CONSTRAINT product_variants_reserved_stock_lte_stock CHECK (reserved_stock <= stock)');
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('product_variants');
    }
};
