<?php

namespace App\Services\Admin;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Services\Stock\StockLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductVariantService
{
    use ResolvesAdminPagination;
    use StoresUploadedFiles;

    public function __construct(private readonly StockLogService $stockLogs) {}

    public function indexData(Request $request, ?Product $product = null): array
    {
        $search = $request->string('search')->trim()->toString();
        $status = $request->string('status')->toString();
        $availability = $request->string('availability')->toString();
        $available = ProductVariant::AVAILABLE_STOCK_SQL;
        $sorts = [
            'product' => Product::select('name')->whereColumn('products.id', 'product_variants.product_id'),
            'sku' => 'sku', 'color' => 'color_name', 'capacity' => DB::raw('cast(size as decimal(12,2))'), 'stock' => 'stock',
            'reserved' => 'reserved_stock', 'available' => 'available_stock', 'price' => 'price',
            'status' => 'is_active', 'created' => 'created_at',
        ];
        $sort = $request->string('sort')->toString();
        $sort = isset($sorts[$sort]) ? $sort : 'created';
        $direction = $request->input('direction') === 'asc' ? 'asc' : 'desc';
        $base = ProductVariant::query()->whereHas('product')
            ->when($product, fn ($query) => $query->whereBelongsTo($product));
        $stats = (clone $base)
            ->selectRaw('count(*) as total, count(distinct product_id) as products, count(case when is_active = 1 then 1 end) as active')
            ->selectRaw('sum(stock) as stock, sum(reserved_stock) as reserved, count(case when reserved_stock > 0 then 1 end) as reserved_variants')
            ->selectRaw("sum($available) as available, count(case when ($available) between 1 and 5 then 1 end) as low_stock")
            ->first();

        return [
            'variants' => $base
                ->select('product_variants.*')
                ->selectRaw("$available as available_stock")
                ->selectRaw(ProductVariant::EFFECTIVE_PRICE_SQL.' as price')
                ->with(['product:id,name', 'product.primaryImage:id,product_id,image_url'])
                ->when($search !== '', fn ($query) => $query->where(fn ($query) => $query
                    ->where('sku', 'like', "%{$search}%")
                    ->orWhere('color_name', 'like', "%{$search}%")
                    ->orWhere('size', 'like', "%{$search}%")
                    ->orWhereHas('product', fn ($query) => $query->where('name', 'like', "%{$search}%")->orWhere('sku', 'like', "%{$search}%"))))
                ->when(in_array($status, ['active', 'inactive'], true), fn ($query) => $query->where('is_active', $status === 'active'))
                ->when($availability === 'in_stock', fn ($query) => $query->whereRaw("($available) > 5"))
                ->when($availability === 'low_stock', fn ($query) => $query->whereRaw("($available) between 1 and 5"))
                ->when($availability === 'sold_out', fn ($query) => $query->whereRaw("($available) = 0"))
                ->orderBy($sorts[$sort], $direction)
                ->when($sort === 'capacity', fn ($query) => $query->orderBy('size', $direction))
                ->orderByDesc('id')
                ->paginate($this->catalogPerPage($request))
                ->withQueryString()
                ->through(fn (ProductVariant $variant): array => $this->row($variant)),
            'filters' => compact('search', 'status', 'availability', 'sort', 'direction'),
            'stats' => array_map('intval', $stats->getAttributes()),
        ];
    }

    public function create(Request $request): ProductVariant
    {
        $validated = $this->payload($request, true);

        return DB::transaction(function () use ($request, $validated): ProductVariant {
            $variant = ProductVariant::query()->create($validated);
            $this->stockLogs->logIfChanged($variant, 0, $variant->stock, $request->user()->id, 'adjustment', 'Initial variant stock.');

            return $variant;
        });
    }

    public function update(ProductVariant $variant, Request $request): void
    {
        $validated = $this->payload($request, $variant->is_active, $variant);

        DB::transaction(function () use ($request, $variant, $validated): void {
            $stockBefore = $variant->stock;
            $variant->update($validated);
            $this->stockLogs->logIfChanged($variant, $stockBefore, $variant->stock, $request->user()->id, 'adjustment', 'Stock updated from variant form.');
        });
    }

    public function delete(ProductVariant $variant): string
    {
        if ($variant->orderItems()->exists()) {
            $variant->update(['is_active' => false]);

            return 'Variant sudah pernah dibeli, jadi dinonaktifkan.';
        }

        $this->deletePublicFile($variant->image_url);
        $variant->delete();

        return 'Variant berhasil dihapus.';
    }

    public function productOptions()
    {
        return Product::query()
            ->with('primaryImage:id,product_id,image_url')
            ->orderBy('name')
            ->get(['id', 'name', 'slug', 'sku'])
            ->map(fn (Product $product): array => [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'sku' => $product->sku,
                'image_url' => $product->primaryImage?->image_url,
            ]);
    }

    public function formData(ProductVariant $variant): array
    {
        $variant->load('product:id,name');

        return [
            ...$variant->only(['id', 'product_id', 'sku', 'color_name', 'color_hex', 'size', 'regular_price', 'sale_price', 'stock', 'reserved_stock', 'weight', 'length', 'width', 'height', 'image_url', 'is_active']),
            'product' => $variant->product?->name,
        ];
    }

    private function row(ProductVariant $variant): array
    {
        return [
            ...$variant->only(['id', 'product_id', 'sku', 'size', 'color_name', 'color_hex', 'stock', 'reserved_stock', 'is_active']),
            'product' => $variant->product->name,
            'price' => $variant->effectivePrice(),
            'available_stock' => (int) $variant->available_stock,
            'image_url' => $variant->image_url ?: $variant->product->primaryImage?->image_url,
            'created_at' => $variant->created_at?->toFormattedDateString(),
        ];
    }

    private function payload(Request $request, bool $defaultActive, ?ProductVariant $variant = null): array
    {
        $validated = $request->validated();
        $validated['is_active'] = $request->boolean('is_active', $defaultActive);
        unset($validated['image']);

        if ($request->hasFile('image')) {
            $this->deletePublicFile($variant?->image_url);
            $validated['image_url'] = $this->storePublicFile($request->file('image'), 'images/variants');
        }

        return $validated;
    }
}
