<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['product_id'])]
class FlashSale extends Model
{
    protected $table = 'flash_sale';

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class)->withTrashed();
    }

    public static function availableProducts(): Builder
    {
        return Product::query()
            ->where('status', 'published')
            ->whereHas('variants', fn (Builder $query) => $query->catalogPriced())
            ->whereDoesntHave('flashSale');
    }
}
