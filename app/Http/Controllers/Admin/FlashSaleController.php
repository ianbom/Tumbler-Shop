<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\FlashSaleRequest;
use App\Models\FlashSale;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Response;

class FlashSaleController extends Controller
{
    public function index(): Response
    {
        return inertia('admin/flash-sales/index', [
            'flashSales' => FlashSale::query()
                ->with(['product' => fn ($query) => $query->withCatalogPrices()->with('primaryImage')])
                ->orderByDesc('id')->get()
                ->map(function (FlashSale $sale) {
                    $product = $sale->product;

                    return [
                        'id' => $sale->id,
                        'name' => $product->name,
                        'sku' => $product->sku,
                        'image' => $product->primaryImage?->image_url,
                        'price' => $product->catalog_sale_price ?? $product->catalog_regular_price,
                        'status' => $product->trashed() ? 'deleted' : $product->status,
                        'created_at' => $sale->created_at,
                    ];
                }),
            'products' => FlashSale::availableProducts()->orderBy('name')->get(['id', 'name', 'sku']),
        ]);
    }

    public function store(FlashSaleRequest $request): RedirectResponse
    {
        $now = now();
        $rows = array_map(fn ($id) => [
            'product_id' => $id, 'created_at' => $now, 'updated_at' => $now,
        ], $request->validated('product_ids'));

        try {
            DB::transaction(fn () => FlashSale::query()->insert($rows));
        } catch (UniqueConstraintViolationException) {
            return back()->withErrors(['product_ids' => 'Produk sudah terdaftar di Flash Sale.']);
        }

        return back()->with('success', 'Produk ditambahkan ke Flash Sale.');
    }

    public function update(FlashSaleRequest $request, FlashSale $flashSale): RedirectResponse
    {
        try {
            $flashSale->update($request->validated());
        } catch (UniqueConstraintViolationException) {
            return back()->withErrors(['product_id' => 'Produk sudah terdaftar di Flash Sale.']);
        }

        return back()->with('success', 'Produk Flash Sale diganti.');
    }

    public function destroy(FlashSale $flashSale): RedirectResponse
    {
        $flashSale->delete();

        return back()->with('success', 'Produk dihapus dari Flash Sale.');
    }
}
