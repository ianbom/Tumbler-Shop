<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $this->setDefaults('Tumbler', 'Redaksi Tumbler');
    }

    public function down(): void
    {
        $this->setDefaults('Axegear', 'AxeGear Editorial');
    }

    private function setDefaults(string $brand, string $author): void
    {
        Schema::table('products', function (Blueprint $table) use ($brand): void {
            $table->string('brand_name', 150)->default($brand)->change();
        });

        Schema::table('blog_articles', function (Blueprint $table) use ($author): void {
            $table->string('author_name', 180)->default($author)->change();
        });
    }
};
