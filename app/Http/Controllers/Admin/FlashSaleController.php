<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\FlashSaleRequest;
use App\Models\FlashSale;
use App\Models\Product;
use App\Models\ProductImage;
use App\Services\Admin\ResolvesAdminPagination;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Inertia\Response;

class FlashSaleController extends Controller
{
    use ResolvesAdminPagination;

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => 'nullable|string|max:255',
            'sort' => 'sometimes|in:name,sku,catalog_price,created_at',
            'direction' => 'sometimes|in:asc,desc',
            'page' => 'sometimes|integer|min:1|max:10000000',
            'per_page' => 'sometimes|integer|in:5,10,20,50',
        ]);
        $search = $filters['search'] ?? '';
        $sort = $filters['sort'] ?? 'created_at';
        $direction = $filters['direction'] ?? 'desc';
        $image = ProductImage::query()->select('image_url')->whereColumn('product_id', 'products.id')
            ->orderByDesc('is_primary')->orderBy('sort_order')->orderBy('id')->limit(1);

        $sales = Product::withTrashed()
            ->join('flash_sale', 'flash_sale.product_id', '=', 'products.id')
            ->select('flash_sale.id as sale_id', 'flash_sale.created_at', 'products.name', 'products.sku', 'products.status', 'products.deleted_at')
            ->selectSub($image, 'image')->withCatalogPrices()
            ->when($search !== '', fn ($query) => $query->where(fn ($query) => $query
                ->where('products.name', 'like', "%{$search}%")->orWhere('products.sku', 'like', "%{$search}%")))
            ->orderBy($sort === 'created_at' ? 'flash_sale.created_at' : $sort, $direction)
            ->latest('flash_sale.id')
            ->paginate($this->catalogPerPage($request))
            ->through(fn (Product $product) => [
                'id' => $product->sale_id,
                'name' => $product->name,
                'sku' => $product->sku,
                'image' => $product->image,
                'price' => $product->catalog_sale_price ?? $product->catalog_regular_price,
                'status' => $product->trashed() ? 'deleted' : $product->status,
                'created_at' => $product->created_at,
            ]);

        return inertia('admin/flash-sales/index', [
            'flashSales' => $sales->items(),
            'pagination' => Arr::only($sales->toArray(), ['from', 'to', 'current_page', 'last_page', 'per_page', 'total']),
            'filters' => compact('search', 'sort', 'direction'),
            'products' => FlashSale::availableProducts()->select('id', 'name', 'sku')
                ->selectSub($image, 'image')->orderBy('name')->get(),
        ]);
    }

    public function store(FlashSaleRequest $request): RedirectResponse
    {
        $now = now();
        $rows = array_map(fn ($id) => [
            'product_id' => $id, 'created_at' => $now, 'updated_at' => $now,
        ], $request->validated('product_ids'));

        try {
            DB::transaction(function () use ($rows) {
                FlashSale::query()->insert($rows);
                $this->recordPromotion(array_column($rows, 'product_id'));
            });
        } catch (UniqueConstraintViolationException) {
            return back()->withErrors(['product_ids' => 'Produk sudah terdaftar di Flash Sale.']);
        }

        return back()->with('success', 'Produk ditambahkan ke Flash Sale.');
    }

    public function update(FlashSaleRequest $request, FlashSale $flashSale): RedirectResponse
    {
        try {
            DB::transaction(function () use ($flashSale, $request) {
                $old = $flashSale->product_id;
                $flashSale->update($request->validated());
                $this->recordPromotion([$flashSale->product_id], $old);
            });
        } catch (UniqueConstraintViolationException) {
            return back()->withErrors(['product_id' => 'Produk sudah terdaftar di Flash Sale.']);
        }

        return back()->with('success', 'Produk Flash Sale diganti.');
    }

    private function recordPromotion(array $products, ?int $removed = null): void
    {
        if ($removed) {
            DB::table('flash_sale_history')->where('product_id', $removed)->whereNull('ended_at')->update(['ended_at' => now()]);
        }
        if ($products) {
            DB::table('flash_sale_history')->insert(Product::whereKey($products)->withCatalogPrices()->get()
                ->map(fn ($p) => ['product_id' => $p->id, 'started_at' => now(), 'price' => $p->catalog_price])->all());
        }
    }

    public function destroy(FlashSale $flashSale): RedirectResponse
    {
        DB::transaction(function () use ($flashSale) {
            $flashSale->delete();
            $this->recordPromotion([], $flashSale->product_id);
        });

        return back()->with('success', 'Produk dihapus dari Flash Sale.');
    }
}
