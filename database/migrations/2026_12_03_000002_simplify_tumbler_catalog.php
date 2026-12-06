<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Fresh databases already have the final schema in their create migrations.
        if ($this->usesLegacyMigrations() || ! Schema::hasColumn('users', 'google_id')) {
            throw new RuntimeException('Selesaikan migrasi lama pada commit 2df3347 sebelum memakai skema gabungan.');
        }
    }

    public function down(): void
    {
        if ($this->usesLegacyMigrations()) {
            throw new RuntimeException('Batch migrasi lama hanya dapat dipulihkan dari cadangan sebelum penyederhanaan katalog.');
        }
    }

    private function usesLegacyMigrations(): bool
    {
        return DB::table(config('database.migrations.table'))
            ->where('migration', '2025_08_14_170933_add_two_factor_columns_to_users_table')
            ->exists();
    }
};
