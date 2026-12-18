<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('banners', function (Blueprint $table) {
            $table->dropIndex(['placement', 'is_active', 'sort_order']);
            $table->dropColumn(['subtitle', 'button_text', 'image_mobile_url', 'placement']);
            $table->index(['is_active', 'sort_order']);
        });
    }

    public function down(): void
    {
        Schema::table('banners', function (Blueprint $table) {
            $table->dropIndex(['is_active', 'sort_order']);
            $table->string('subtitle')->nullable();
            $table->string('button_text', 100)->nullable();
            $table->text('image_mobile_url')->nullable();
            $table->string('placement', 100)->default('homepage');
            $table->index(['placement', 'is_active', 'sort_order']);
        });
    }
};
