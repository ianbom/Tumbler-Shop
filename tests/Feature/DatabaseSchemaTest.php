<?php

use Database\Seeders\SiteSettingSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

uses(RefreshDatabase::class);

it('matches the ecommerce database specification', function () {
    foreach ([
        'collections',
        'product_collections',
        'gallery_images',
        'gallery_categories',
        'gallery_category_image',
        'blog_articles',
        'new_product_pages',
        'new_product_gallery_images',
        'voucher_products',
        'voucher_categories',
    ] as $table) {
        expect(Schema::hasTable($table))->toBeFalse($table.' table should be absent');
    }

    expect(Schema::hasTable('vouchers'))->toBeTrue()
        ->and(Schema::hasColumn('vouchers', 'starts_at'))->toBeFalse()
        ->and(Schema::hasColumn('vouchers', 'ends_at'))->toBeFalse()
        ->and(Schema::hasTable('product_reviews'))->toBeFalse()
        ->and(Schema::hasColumn('products', 'name'))->toBeTrue();

    foreach (['brand_name', 'product_line', 'style_name', 'regular_price', 'sale_price', 'short_description', 'weight', 'length', 'width', 'height'] as $column) {
        expect(Schema::hasColumn('products', $column))->toBeFalse($column);
    }

    foreach (['variant_name', 'package_type'] as $column) {
        expect(Schema::hasColumn('product_variants', $column))->toBeFalse($column);
    }

    expect(Schema::hasColumns('product_variants', [
        'regular_price',
        'sale_price',
        'weight',
        'length',
        'width',
        'height',
        'stock',
        'reserved_stock',
    ]))->toBeTrue();

    expect(Schema::hasColumns('banners', ['title', 'is_active']))->toBeTrue()
        ->and(Schema::hasColumn('banners', 'starts_at'))->toBeFalse()
        ->and(Schema::hasColumn('banners', 'ends_at'))->toBeFalse()
        ->and(Schema::hasColumn('products', 'meta_title'))->toBeFalse()
        ->and(Schema::hasColumn('products', 'meta_description'))->toBeFalse()
        ->and(Schema::hasColumn('products', 'stock_status'))->toBeFalse()
        ->and(Schema::hasColumn('products', 'barcode'))->toBeFalse()
        ->and(Schema::hasColumn('product_variants', 'barcode'))->toBeFalse()
        ->and(Schema::hasColumn('product_variants', 'reserved_stock'))->toBeTrue();

    expect(Schema::hasColumns('orders', [
        'insurance_cost',
        'source_channel',
        'stock_reserved_at',
        'stock_released_at',
        'stock_finalized_at',
    ]))->toBeTrue();
});

it('resets local payment expiry when demo defaults are seeded again', function () {
    DB::table('site_settings')->insert([
        'key' => 'payment_expiry_duration', 'value' => '30', 'type' => 'integer',
    ]);
    $this->seed(SiteSettingSeeder::class);
    expect(DB::table('site_settings')->where('key', 'payment_expiry_duration')->value('value'))->toBe('1440');
});

it('guards consolidation and rollback when the ledger follows the old migration chain', function () {
    $checkpoint = require database_path('migrations/2026_12_03_000002_simplify_tumbler_catalog.php');
    DB::table('migrations')->insert([
        'migration' => '2025_08_14_170933_add_two_factor_columns_to_users_table',
        'batch' => 1,
    ]);

    expect(fn () => $checkpoint->up())->toThrow(RuntimeException::class, 'Selesaikan migrasi lama')
        ->and(fn () => $checkpoint->down())->toThrow(RuntimeException::class, 'Batch migrasi lama');
});

it('stores DOKU payment identities without legacy gateway columns', function () {
    expect(Schema::hasColumns('payments', [
        'provider_reference', 'create_request_id', 'checkout_url', 'expires_at', 'last_synced_at',
    ]))->toBeTrue();

    foreach (['midtrans_order_id', 'midtrans_transaction_id', 'midtrans_snap_token', 'midtrans_redirect_url', 'fraud_status'] as $column) {
        expect(Schema::hasColumn('payments', $column))->toBeFalse();
    }

    expect(Schema::hasColumn('payment_logs', 'notification_request_id'))->toBeTrue();
    $indexes = collect(Schema::getIndexes('payments'));
    foreach ([['order_id'], ['provider_reference'], ['create_request_id']] as $columns) {
        expect($indexes->contains(fn (array $index) => $index['unique'] && $index['columns'] === $columns))->toBeTrue();
    }
    expect(collect(Schema::getIndexes('payment_logs'))->contains(
        fn (array $index) => $index['unique'] && $index['columns'] === ['provider', 'notification_request_id'],
    ))->toBeTrue();
});
