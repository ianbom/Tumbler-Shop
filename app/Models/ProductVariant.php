<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'product_id',
    'sku',
    'color_name',
    'color_hex',
    'size',
    'regular_price',
    'sale_price',
    'stock',
    'reserved_stock',
    'weight',
    'length',
    'width',
    'height',
    'image_url',
    'is_active',
])]
class ProductVariant extends Model
{
    use SoftDeletes;

    public const AVAILABLE_STOCK_SQL = 'case when is_active = 1 and stock > reserved_stock then stock - reserved_stock else 0 end';

    public const SALE_PRICE_SQL = 'case when product_variants.sale_price < product_variants.regular_price then product_variants.sale_price end';

    public const EFFECTIVE_PRICE_SQL = 'coalesce('.self::SALE_PRICE_SQL.', product_variants.regular_price)';

    public function scopeCatalogPriced(Builder $query): Builder
    {
        return $query->where('is_active', true)->whereNotNull('regular_price');
    }

    public function effectivePrice(): ?float
    {
        return $this->regular_price === null ? null : ($this->discountPrice() ?? (float) $this->regular_price);
    }

    public function discountPrice(): ?float
    {
        return $this->sale_price !== null && $this->regular_price !== null && (float) $this->sale_price < (float) $this->regular_price
            ? (float) $this->sale_price
            : null;
    }

    public function cartItems(): HasMany
    {
        return $this->hasMany(CartItem::class);
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function stockLogs(): HasMany
    {
        return $this->hasMany(StockLog::class);
    }

    protected function casts(): array
    {
        return [
            'height' => 'integer',
            'is_active' => 'boolean',
            'length' => 'integer',
            'regular_price' => 'decimal:2',
            'reserved_stock' => 'integer',
            'sale_price' => 'decimal:2',
            'stock' => 'integer',
            'weight' => 'integer',
            'width' => 'integer',
        ];
    }
}
