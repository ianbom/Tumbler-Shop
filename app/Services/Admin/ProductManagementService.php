<?php

namespace App\Services\Admin;

use App\Http\Requests\Admin\ProductRequest;
use App\Models\Category;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Services\Stock\StockLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ProductManagementService
{
    use ResolvesAdminPagination;

    public function __construct(
        private readonly ProductImageService $images,
        private readonly StockLogService $stockLogs,
    ) {}

    public function indexData(Request $request): array
    {
        $filters = [
            'search' => $request->string('search')->toString(),
            'category_id' => $request->string('category_id')->toString(),
            'status' => $request->string('status')->toString(),
            'availability' => $request->string('availability')->toString(),
            'is_featured' => $request->string('is_featured')->toString(),
            'is_new_arrival' => $request->string('is_new_arrival')->toString(),
            'is_best_seller' => $request->string('is_best_seller')->toString(),
            'sort' => $request->string('sort')->toString(),
            'direction' => $request->string('direction')->toString(),
        ];
        $sort = in_array($filters['sort'], ['product', 'sku', 'stock', 'category', 'price', 'status', 'created'], true) ? $filters['sort'] : 'created';
        $direction = $filters['direction'] === 'asc' ? 'asc' : 'desc';
        $filters['sort'] = $sort;
        $filters['direction'] = $direction;

        $inventory = ProductVariant::query()
            ->select('product_id')
            ->selectRaw('sum('.ProductVariant::AVAILABLE_STOCK_SQL.') as available')
            ->groupBy('product_id');
        $counts = Product::query()->selectRaw("count(*) as total, count(case when status = 'published' then 1 end) as published")->first();
        $variants = ProductVariant::query()->whereHas('product')
            ->selectRaw('count(*) as total, count(case when is_active = 1 then 1 end) as active, sum(reserved_stock) as reserved')->first();
        $sold = OrderItem::query()->whereHas('order', fn ($query) => $query->where('payment_status', 'paid'))
            ->selectRaw('sum(quantity) as units, count(distinct order_id) as orders_count')->first();

        return [
            'products' => Product::query()
                ->leftJoinSub($inventory, 'inventory', 'inventory.product_id', '=', 'products.id')
                ->select('products.*')->selectRaw('coalesce(inventory.available, 0) as available_stock')
                ->withCatalogPrices()
                ->with(['category:id,name', 'primaryImage:id,product_id,image_url,alt_text'])
                ->withSum('variants as total_stock', 'stock')
                ->withSum('variants as total_reserved_stock', 'reserved_stock')
                ->withCount('variants')
                ->when($filters['search'] !== '', fn ($query) => $query->where(fn ($query) => $query
                    ->where('name', 'like', "%{$filters['search']}%")
                    ->orWhere('sku', 'like', "%{$filters['search']}%")
                    ->orWhereHas('category', fn ($query) => $query->where('name', 'like', "%{$filters['search']}%"))
                    ->orWhereHas('variants', fn ($query) => $query->where('sku', 'like', "%{$filters['search']}%"))))
                ->when($filters['category_id'] !== '', fn ($query) => $query->where('category_id', $filters['category_id']))
                ->when($filters['status'] !== '', fn ($query) => $query->where('status', $filters['status']))
                ->when($filters['is_featured'] !== '', fn ($query) => $query->where('is_featured', $filters['is_featured'] === '1'))
                ->when($filters['is_new_arrival'] !== '', fn ($query) => $query->where('is_new_arrival', $filters['is_new_arrival'] === '1'))
                ->when($filters['is_best_seller'] !== '', fn ($query) => $query->where('is_best_seller', $filters['is_best_seller'] === '1'))
                ->when($filters['availability'] === 'in_stock', fn ($query) => $query->where('inventory.available', '>', 5))
                ->when($filters['availability'] === 'low_stock', fn ($query) => $query->whereBetween('inventory.available', [1, 5]))
                ->when($filters['availability'] === 'sold_out', fn ($query) => $query->whereRaw('coalesce(inventory.available, 0) = 0'))
                ->when(in_array($sort, ['sku', 'status'], true), fn ($query) => $query->orderBy($sort, $direction))
                ->when($sort === 'stock', fn ($query) => $query->orderBy('available_stock', $direction))
                ->when($sort === 'category', fn ($query) => $query->orderBy(Category::select('name')->whereColumn('categories.id', 'products.category_id'), $direction))
                ->when($sort === 'product', fn ($query) => $query->orderBy('name', $direction))
                ->when($sort === 'price', fn ($query) => $query->orderByRaw('catalog_price is null')->orderBy('catalog_price', $direction))
                ->when($sort === 'created', fn ($query) => $query->orderBy('created_at', $direction))
                ->orderByDesc('id')
                ->paginate($this->catalogPerPage($request))
                ->withQueryString()
                ->through(fn (Product $product): array => $this->row($product)),
            'filters' => $filters,
            'stats' => [
                'total' => (int) $counts->total,
                'published' => (int) $counts->published,
                'variants' => (int) $variants->total,
                'active' => (int) $variants->active,
                'stock' => (int) DB::query()->fromSub($inventory->whereHas('product'), 'totals')->sum('available'),
                'reserved' => (int) $variants->reserved,
                'sales' => (int) $sold->units,
                'paidOrders' => (int) $sold->orders_count,
            ],
        ];
    }

    public function create(ProductRequest $request): Product
    {
        $validated = $request->validated();
        $this->assertVariantSkusAreUnique($validated['variants'] ?? []);

        return DB::transaction(function () use ($request, $validated): Product {
            $validated['slug'] ??= $this->uniqueSlug($validated['name']);
            $product = Product::query()->create($this->payload($request, $validated));
            $this->images->sync($request, $product, $validated['images'] ?? []);
            $this->syncVariants($request, $product, $validated['variants'] ?? [], $request->user()->id);
            if ($product->status === 'published') {
                $this->publish($product);
            }

            return $product;
        });
    }

    public function update(Product $product, ProductRequest $request): void
    {
        $validated = $request->validated();
        $this->assertVariantSkusAreUnique($validated['variants'] ?? []);

        DB::transaction(function () use ($request, $product, $validated): void {
            $product = Product::query()->lockForUpdate()->findOrFail($product->id);
            $validated['slug'] ??= $product->slug;
            $product->update($this->payload($request, $validated));
            $this->images->sync($request, $product, $validated['images'] ?? []);
            $this->syncVariants($request, $product, $validated['variants'] ?? [], $request->user()->id);
            if ($product->status === 'published') {
                $this->publish($product);
            }
        });
    }

    public function publish(Product $product): void
    {
        $product->loadCount(['images as primary_images_count' => fn ($query) => $query->where('is_primary', true)]);
        $hasActiveVariant = $product->variants()->catalogPriced()
            ->whereColumn('stock', '>', 'reserved_stock')
            ->where('weight', '>', 0)->where('length', '>', 0)->where('width', '>', 0)->where('height', '>', 0)
            ->exists();

        if ($product->primary_images_count < 1 || ! $hasActiveVariant) {
            throw ValidationException::withMessages([
                'product' => $product->name.': Tambahkan gambar utama dan minimal satu varian aktif dengan stok tersedia, harga, serta dimensi pengiriman yang valid.',
            ]);
        }

        $product->update(['status' => 'published']);
    }

    public function archive(Product $product): void
    {
        $product->update(['status' => 'archived']);
    }

    public function duplicate(Product $product): Product
    {
        return DB::transaction(function () use ($product): Product {
            $product->load(['images', 'variants']);
            $copy = $product->replicate(['slug', 'sku', 'status']);
            $copy->name = $product->name.' Copy';
            $copy->slug = $this->uniqueSlug($product->slug.'-copy');
            $copy->sku = $product->sku ? $this->uniqueSku($product->sku.'-COPY') : null;
            $copy->status = 'draft';
            $copy->save();

            foreach ($product->images as $image) {
                $copy->images()->create($image->only(['image_url', 'alt_text', 'sort_order', 'is_primary']));
            }

            foreach ($product->variants as $variant) {
                $variantCopy = $variant->replicate(['sku']);
                $variantCopy->sku = $this->uniqueVariantSku($variant->sku.'-COPY');
                $copy->variants()->save($variantCopy);
            }

            return $copy;
        });
    }

    public function delete(Product $product): array
    {
        return DB::transaction(function () use ($product): array {
            $product = Product::query()->lockForUpdate()->findOrFail($product->id);
            $reserved = $product->variants()->lockForUpdate()->get(['reserved_stock'])->sum('reserved_stock');
            if ($reserved > 0 || $product->orderItems()->exists()) {
                $this->archive($product);

                return ['archived' => true, 'message' => 'Product archived to protect order history or reserved stock.'];
            }
            $product->delete();

            return ['archived' => false, 'message' => 'Product deleted.'];
        });
    }

    public function bulk(array $ids, string $action): string
    {
        return DB::transaction(function () use ($ids, $action): string {
            $rows = Product::query()->whereKey($ids)->orderBy('id')->lockForUpdate()->get();
            if ($rows->count() !== count($ids)) {
                throw ValidationException::withMessages(['ids' => 'Selection changed. Reload the list and try again.']);
            }

            if ($action === 'publish') {
                $unpublished = $rows->where('status', '!=', 'published');
                foreach ($unpublished as $product) {
                    $this->publish($product);
                }

                return 'Published: '.$unpublished->count().'.';
            }

            $archived = 0;
            foreach ($rows as $row) {
                if ($action === 'archive') {
                    $this->archive($row);
                    $archived++;
                } elseif ($this->delete($row)['archived']) {
                    $archived++;
                }
            }

            return $action === 'archive' ? "Archived: {$archived}." : sprintf('Deleted: %d. Archived for order history or reservations: %d.', count($ids) - $archived, $archived);
        });
    }

    public function showData(Product $product): array
    {
        $product->load([
            'category:id,name',
            'images',
            'variants' => fn ($query) => $query->withCount('orderItems')->latest(),
            'variants.stockLogs' => fn ($query) => $query->latest()->limit(10),
            'orderItems' => fn ($query) => $query->latest()->limit(10),
        ]);

        $prices = Product::query()->withCatalogPrices()->findOrFail($product->id);
        $product->setAttribute('catalog_regular_price', $prices->catalog_regular_price);
        $product->setAttribute('catalog_sale_price', $prices->catalog_sale_price);

        return $this->detail($product);
    }

    public function formData(Product $product): array
    {
        $product->loadMissing(['images', 'variants']);

        return [
            ...$product->only([
                'id', 'category_id', 'name', 'slug', 'sku', 'description',
                'status', 'is_featured', 'is_new_arrival', 'is_best_seller',
            ]),
            'images' => $product->images->map->only(['id', 'image_url', 'alt_text', 'sort_order', 'is_primary'])->values(),
            'variants' => $product->variants->map->only(['id', 'sku', 'color_name', 'color_hex', 'size', 'regular_price', 'sale_price', 'stock', 'reserved_stock', 'weight', 'length', 'width', 'height', 'image_url', 'is_active'])->values(),
        ];
    }

    public function options(): array
    {
        return [
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'statuses' => ['draft', 'published', 'archived'],
        ];
    }

    private function payload(Request $request, array $validated): array
    {
        return [
            ...collect($validated)->except(['images', 'variants'])->all(),
            'is_featured' => $request->boolean('is_featured'),
            'is_new_arrival' => $request->boolean('is_new_arrival'),
            'is_best_seller' => $request->boolean('is_best_seller'),
        ];
    }

    private function syncVariants(Request $request, Product $product, array $variants, int $userId): void
    {
        $variants = collect($variants)
            ->map(fn (array $variant, int $index): array => [...$variant, '_index' => $index])
            ->filter(fn (array $variant): bool => filled($variant['sku'] ?? null))
            ->values();
        $keptIds = [];
        $folder = 'product/'.Str::slug($product->slug ?: $product->name).'/variants';

        foreach ($variants as $index => $variant) {
            $productVariant = isset($variant['id']) ? $product->variants()->whereKey($variant['id'])->lockForUpdate()->firstOrFail() : null;
            if ($productVariant && isset($variant['original_stock']) && (int) $variant['original_stock'] !== (int) $productVariant->stock) {
                throw ValidationException::withMessages(["variants.{$variant['_index']}.stock" => 'Stock has changed. Reload before editing.']);
            }
            $reserved = (int) ($productVariant?->reserved_stock ?? 0);
            if ($reserved > (int) ($variant['stock'] ?? 0)) {
                throw ValidationException::withMessages(["variants.{$variant['_index']}.reserved_stock" => 'Stok yang dicadangkan tidak boleh melebihi stok total.']);
            }

            $uploadedImage = $request->file("variants.{$variant['_index']}.image");
            $payload = [
                'sku' => $variant['sku'],
                'color_name' => $variant['color_name'] ?? null,
                'color_hex' => $variant['color_hex'] ?? null,
                'size' => $variant['size'] ?? null,
                'regular_price' => $variant['regular_price'] ?? null,
                'sale_price' => $variant['sale_price'] ?? null,
                'stock' => $variant['stock'] ?? 0,
                'reserved_stock' => $reserved,
                'weight' => $variant['weight'] ?? null,
                'length' => $variant['length'] ?? null,
                'width' => $variant['width'] ?? null,
                'height' => $variant['height'] ?? null,
                'image_url' => $uploadedImage
                    ? $this->images->upload($uploadedImage, $folder, $this->makeVariantFilename($variant['sku'], $index, $uploadedImage->extension()), "variants.{$variant['_index']}.image")
                    : ($variant['image_url'] ?? null),
                'is_active' => (bool) ($variant['is_active'] ?? false),
            ];

            if ($productVariant) {
                $stockBefore = $productVariant->stock;

                if ($uploadedImage || blank($payload['image_url'])) {
                    $this->images->deleteStoredImage($productVariant->image_url);
                }

                $productVariant->update($payload);
                $this->stockLogs->logIfChanged($productVariant, $stockBefore, $payload['stock'], $userId, 'adjustment', 'Stock updated from product form.');
                $keptIds[] = (int) $variant['id'];

                continue;
            }

            $created = $product->variants()->create($payload);
            $this->stockLogs->logIfChanged($created, 0, $created->stock, $userId, 'adjustment', 'Initial variant stock.');
            $keptIds[] = $created->id;
        }

        $product->variants()->whereNotIn('id', $keptIds)->lockForUpdate()->get()->each(function (ProductVariant $variant): void {
            if ($variant->reserved_stock > 0) {
                throw ValidationException::withMessages(['variants' => 'Cannot remove a reserved SKU.']);
            }
            if ($variant->orderItems()->exists()) {
                $variant->update(['is_active' => false]);

                return;
            }

            $this->images->deleteStoredImage($variant->image_url);
            $variant->delete();
        });
    }

    private function makeVariantFilename(string $sku, int $index, string $extension): string
    {
        $name = Str::slug($sku) ?: 'variant';

        return $name.'-'.($index + 1).'-'.Str::uuid().'.'.(strtolower($extension) ?: 'jpg');
    }

    private function assertVariantSkusAreUnique(array $variants): void
    {
        $variants = array_filter($variants, fn ($v) => filled($v['sku'] ?? null));
        $incoming = collect($variants)->pluck('sku')->map(fn ($sku) => Str::upper($sku))->values();

        $duplicates = $incoming->duplicates()->all();
        $query = ProductVariant::withTrashed()->whereIn(DB::raw('UPPER(sku)'), $incoming);

        $taken = $query->get(['id', 'sku'])->keyBy(fn ($row) => Str::upper($row->sku));
        $errors = [];
        foreach ($variants as $index => $variant) {
            $sku = Str::upper($variant['sku']);
            if (in_array($sku, $duplicates)) {
                $errors["variants.{$index}.sku"] = 'SKU varian ini sama dengan varian lain dalam produk ini. Gunakan SKU yang berbeda.';
            } elseif ($taken->has($sku) && $taken[$sku]->id !== (int) ($variant['id'] ?? 0)) {
                $errors["variants.{$index}.sku"] = 'SKU varian ini sudah digunakan produk lain. Gunakan SKU yang berbeda.';
            }
        }
        if ($errors !== []) {
            throw ValidationException::withMessages(['variants' => 'Perbaiki SKU varian yang ditandai. Setiap varian harus memiliki SKU yang berbeda.', ...$errors]);
        }
    }

    private function uniqueSlug(string $slug): string
    {
        $base = rtrim(substr(Str::slug($slug), 0, 210), '-') ?: 'product';
        $candidate = $base;
        $count = 2;

        while (Product::withTrashed()->where('slug', $candidate)->exists()) {
            $candidate = "{$base}-{$count}";
            $count++;
        }

        return $candidate;
    }

    private function uniqueSku(string $sku): string
    {
        $candidate = $sku;
        $count = 2;

        while (Product::query()->where('sku', $candidate)->exists()) {
            $candidate = "{$sku}-{$count}";
            $count++;
        }

        return $candidate;
    }

    private function uniqueVariantSku(string $sku): string
    {
        $candidate = $sku;
        $count = 2;

        while (ProductVariant::query()->where('sku', $candidate)->exists()) {
            $candidate = "{$sku}-{$count}";
            $count++;
        }

        return $candidate;
    }

    private function row(Product $product): array
    {
        return [
            'id' => $product->id,
            'slug' => $product->slug,
            'name' => $product->name,
            'sku' => $product->sku,
            'category' => $product->category?->name,
            'thumbnail' => $product->primaryImage?->image_url,
            'regular_price' => $product->catalog_regular_price,
            'sale_price' => $product->catalog_sale_price,
            'available_stock' => (int) $product->available_stock,
            'total_stock' => (int) ($product->total_stock ?? 0),
            'total_reserved_stock' => (int) ($product->total_reserved_stock ?? 0),
            'variants_count' => $product->variants_count,
            'status' => $product->status,
            'is_featured' => $product->is_featured,
            'is_new_arrival' => $product->is_new_arrival,
            'is_best_seller' => $product->is_best_seller,
            'created_at' => $product->created_at?->toFormattedDateString(),
        ];
    }

    private function detail(Product $product): array
    {
        return [
            ...$this->formData($product),
            'category' => $product->category?->name,
            'orders' => $product->orderItems->map(fn ($item): array => [
                'id' => $item->id,
                'order_id' => $item->order_id,
                'quantity' => $item->quantity,
                'subtotal' => $item->subtotal,
                'created_at' => $item->created_at?->toFormattedDateString(),
            ])->values(),
            'stock_logs' => $product->variants
                ->flatMap(fn (ProductVariant $variant) => $variant->stockLogs->map(fn ($log): array => [
                    'id' => $log->id,
                    'variant' => $variant->sku,
                    'type' => $log->type,
                    'quantity' => $log->quantity,
                    'stock_before' => $log->stock_before,
                    'stock_after' => $log->stock_after,
                    'created_at' => $log->created_at?->toFormattedDateString(),
                ]))
                ->sortByDesc('created_at')
                ->take(10)
                ->values(),
        ];
    }
}
