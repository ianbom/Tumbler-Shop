<?php

namespace App\Models;

use Closure;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'category_id',
    'name',
    'slug',
    'sku',
    'description',
    'status',
    'is_featured',
    'is_new_arrival',
    'is_best_seller',
])]
class Product extends Model
{
    use SoftDeletes;

    public function cartItems(): HasMany
    {
        return $this->hasMany(CartItem::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function collections(): BelongsToMany
    {
        return $this->belongsToMany(Collection::class, 'product_collections')->withPivot('sort_order')->withTimestamps();
    }

    public function flashSale(): HasOne
    {
        return $this->hasOne(FlashSale::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function primaryImage(): HasOne
    {
        return $this->hasOne(ProductImage::class)->where('is_primary', true);
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function scopeWithCatalogPrices(Builder $query, ?Closure $filter = null): Builder
    {
        $variant = ProductVariant::query()
            ->catalogPriced()
            ->whereColumn('product_variants.product_id', 'products.id')
            ->orderByRaw(ProductVariant::EFFECTIVE_PRICE_SQL)
            ->orderBy('product_variants.id')
            ->limit(1);

        if ($filter !== null) {
            $filter($variant);
        }

        return $query->addSelect([
            'catalog_price' => (clone $variant)->selectRaw(ProductVariant::EFFECTIVE_PRICE_SQL),
            'catalog_regular_price' => (clone $variant)->select('regular_price'),
            'catalog_sale_price' => (clone $variant)->selectRaw(ProductVariant::SALE_PRICE_SQL),
        ]);
    }

    public function wishlists(): HasMany
    {
        return $this->hasMany(Wishlist::class);
    }

    protected function casts(): array
    {
        return [
            'is_best_seller' => 'boolean',
            'is_featured' => 'boolean',
            'is_new_arrival' => 'boolean',
            'catalog_regular_price' => 'float',
            'catalog_sale_price' => 'float',
        ];
    }
}
