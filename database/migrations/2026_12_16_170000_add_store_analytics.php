<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('order_items', fn (Blueprint $table) => $table->json('analytics_snapshot')->nullable());
        Schema::table('orders', function (Blueprint $table) {
            $table->string('visit_key', 64)->nullable()->index();
            $table->string('campaign', 100)->nullable();
        });
        Schema::create('store_events', function (Blueprint $table) {
            $table->id();
            $table->string('visit_key', 64);
            $table->string('event', 50);
            $table->string('term', 80)->nullable();
            $table->unsignedInteger('results')->nullable();
            $table->unsignedBigInteger('product_id')->nullable();
            $table->dateTime('created_at')->index();
        });
        Schema::create('variant_costs', function (Blueprint $table) {
            $table->foreignId('variant_id')->primary()->constrained('product_variants')->cascadeOnDelete();
            $table->decimal('cost', 14, 2);
        });
        Schema::create('campaign_spend', function (Blueprint $table) {
            $table->date('day');
            $table->string('campaign', 100);
            $table->decimal('amount', 14, 2);
            $table->primary(['day', 'campaign']);
        });
        Schema::create('flash_sale_history', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('product_id')->index();
            $table->dateTime('started_at');
            $table->dateTime('ended_at')->nullable();
            $table->decimal('price', 14, 2)->nullable();
        });
        DB::table('flash_sale_history')->insertUsing(['product_id', 'started_at'],
            DB::table('flash_sale')->select('product_id')->selectRaw('coalesce(updated_at, created_at, CURRENT_TIMESTAMP)'));
    }

    public function down(): void
    {
        foreach (['flash_sale_history', 'campaign_spend', 'variant_costs', 'store_events'] as $name) {
            Schema::dropIfExists($name);
        }
        Schema::table('orders', function (Blueprint $table) {
            $table->dropIndex(['visit_key']);
            $table->dropColumn(['visit_key', 'campaign']);
        });
        Schema::table('order_items', fn (Blueprint $table) => $table->dropColumn('analytics_snapshot'));
    }
};
