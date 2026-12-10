<?php

namespace App\Services\Customer;

use App\Models\Banner;
use App\Models\CartItem;
use App\Models\Category;
use App\Models\Collection;
use App\Models\Page;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Features;

class ProductBrowsingService
{
    public function homeData(Request $request): array
    {
        $sort = match ($request->query('sort')) {
            'best_seller' => 'best_seller',
            'price' => 'price',
            default => 'latest',
        };
        $order = $sort === 'price' && $request->query('order') === 'asc' ? 'asc' : 'desc';

        return [
            'canRegister' => Features::enabled(Features::registration()),
            'heroBanners' => fn () => $this->activeBanners('homepage')->get()->map(fn ($banner) => $this->bannerCard($banner))->toArray(),
            'heroFilters' => fn () => $this->heroFilters(),
            'promoBanner' => fn () => $this->bannerCard($this->activeBanners('homepage')->skip(1)->first()),
            'ctaBanner' => fn () => $this->bannerCard($this->activeBanners('cta')->first()),
            'collectionBanners' => fn () => $this->activeBanners('collection')->limit(2)->get()->map(fn ($banner) => $this->bannerCard($banner))->toArray(),
            'collections' => Collection::query()->where('is_active', true)->orderBy('sort_order')->get(['name', 'slug', 'banner_mobile_url']),
            'hajjSeries' => fn () => $this->productsForSection('hajj', 3),
            'wePresent' => fn () => $this->productsForSection('new_arrival', 5),
            'recentAdditions' => fn () => $this->productsForSection('new', 6),
            'mostLoved' => fn () => $this->productsForSection('best_seller', 8, $request->user()),
            'journalPosts' => fn () => $this->journalPosts(),
            'homeCategories' => fn () => Category::query()
                ->select('id', 'name', 'slug', 'image_url')
                ->where('is_active', true)
                ->withCount(['products' => fn (Builder $query) => $query->where('status', 'published')])
                ->orderBy('sort_order')->orderBy('id')->get(),
            'homePromoCount' => fn () => Product::query()->where('status', 'published')->whereHas('variants', fn ($query) => $query->catalogPriced()->whereColumn('sale_price', '<', 'regular_price'))->count(),
            'homeSort' => ['sort' => $sort, 'order' => $order],
            'homeProducts' => function () use ($request, $sort, $order) {
                $products = $this->catalogProducts($request->user());
                $this->applySort($products, $sort, $order);

                return $products->limit(12)->get()->map(fn (Product $product) => $this->productCard($product));
            },
        ];
    }

    private function heroFilters(): array
    {
        $variants = ProductVariant::query()
            ->catalogPriced()
            ->whereHas('product', fn (Builder $query) => $query->where('status', 'published'))
            ->distinct()
            ->orderBy('color_name')->orderBy('color_hex')
            ->get(['size', 'color_name', 'color_hex']);

        return [
            'sizes' => $variants->pluck('size')->filter(fn (?string $size) => filled($size))->unique()->sort(SORT_NATURAL | SORT_FLAG_CASE)->values()->all(),
            'colors' => $variants
                ->filter(fn (ProductVariant $variant) => preg_match('/^#(?:[a-f\d]{3}|[a-f\d]{6})$/iD', $variant->color_hex ?? ''))
                ->map(fn (ProductVariant $variant) => [
                    'name' => filled($variant->color_name) ? $variant->color_name : $variant->color_hex,
                    'hex' => strtoupper($variant->color_hex),
                ])
                ->unique('hex')->values()->all(),
        ];
    }

    public function productListData(Request $request): array
    {
        $filters = $this->validatedFilters($request);
        $promoOnly = $filters['type'] === 'discount' || $filters['availability'] === 'promo';
        $skuFilters = fn (Builder $query) => $this->filterVariants($query, $filters);
        $matchingSku = fn (Builder $query) => $skuFilters($query)
            ->when($promoOnly, fn ($query) => $query->whereColumn('sale_price', '<', 'regular_price'))
            ->when($filters['availability'] === 'in_stock', fn ($query) => $query->whereColumn('stock', '>', 'reserved_stock'));

        $products = $this->catalogProducts($request->user(), $matchingSku)
            ->when($filters['search'] !== '', function ($query) use ($filters) {
                $query->where(function ($query) use ($filters) {
                    $query
                        ->where('name', 'like', "%{$filters['search']}%")
                        ->orWhere('sku', 'like', "%{$filters['search']}%")
                        ->orWhere('description', 'like', "%{$filters['search']}%")
                        ->orWhereHas('variants', fn ($query) => $query->catalogPriced()->where('sku', 'like', "%{$filters['search']}%"));
                });
            })
            ->when($filters['category'] !== '', fn ($query) => $query->whereHas('category', fn ($query) => $query->where('slug', $filters['category'])))
            ->when($filters['collection'] !== '', fn ($query) => $query->whereHas('collections', fn ($query) => $query->where('slug', $filters['collection'])))
            ->when($filters['type'] === 'featured', fn ($query) => $query->where('is_featured', true))
            ->when($filters['type'] === 'new_arrival', fn ($query) => $query->where('is_new_arrival', true))
            ->when($filters['type'] === 'best_seller', fn ($query) => $query->where('is_best_seller', true));

        $hasSkuFilters = $filters['color'] !== '' || $filters['size'] !== ''
            || $filters['min_price'] !== null || $filters['max_price'] !== null || $filters['price'] !== 'all';
        if ($hasSkuFilters || $filters['type'] === 'discount') {
            $products->whereHas('variants', fn ($query) => $skuFilters($query->catalogPriced())
                ->when($filters['type'] === 'discount', fn ($query) => $query->whereColumn('sale_price', '<', 'regular_price')));
        }

        $stock = fn (Builder $query) => $skuFilters($query->catalogPriced())
            ->when($filters['type'] === 'discount', fn ($query) => $query->whereColumn('sale_price', '<', 'regular_price'))
            ->whereColumn('stock', '>', 'reserved_stock');
        $inStock = (clone $products)->whereHas('variants', $stock);
        $promo = (clone $products)->whereHas('variants', fn ($query) => $skuFilters($query->catalogPriced())->whereColumn('sale_price', '<', 'regular_price'));
        $availabilityCounts = [
            'all' => $products->count(),
            'in_stock' => $inStock->count(),
            'promo' => $promo->count(),
        ];

        $products = match ($filters['availability']) {
            'in_stock' => $inStock,
            'out_of_stock' => $products->whereDoesntHave('variants', $stock),
            'promo' => $promo,
            default => $products,
        };
        $this->applySort($products, $filters['sort'], $filters['order']);

        return [
            'products' => $products
                ->paginate($filters['per_page'])
                ->withQueryString()
                ->through(fn (Product $product) => $this->productCard($product)),
            'filters' => $filters,
            'options' => $this->filterOptions(),
            'availabilityCounts' => $availabilityCounts,
        ];
    }

    public function productDetailData(Request $request): array
    {
        $slug = (string) $request->query('product', '');

        $product = Product::query()
            ->with($this->productRelations())
            ->withCatalogPrices()
            ->where('status', 'published')
            ->when($request->user(), fn ($query, $user) => $query->withExists([
                'wishlists as is_wishlisted' => fn ($query) => $query->where('user_id', $user->id),
            ]))
            ->when(
                $slug !== '',
                fn ($query) => $query->where('slug', $slug),
                fn ($query) => $query->orderByDesc('is_featured')->orderByDesc('created_at')
            )
            ->firstOrFail();

        return [
            'product' => $this->productDetail($product, $request->user()),
            'relatedProducts' => $this->relatedProducts($product, 8),
            'recentProducts' => $this->recentProducts($product, 4),
        ];
    }

    private function catalogProducts(?User $user, ?Closure $variantFilter = null): Builder
    {
        return Product::query()
            ->with($this->productRelations())
            ->withCatalogPrices($variantFilter)
            ->where('status', 'published')
            ->when($user, fn (Builder $query) => $query->withExists([
                'wishlists as is_wishlisted' => fn (Builder $query) => $query->where('user_id', $user->id),
            ]));
    }

    private function productsForSection(string $section, int $limit, ?User $user = null)
    {
        $query = $this->catalogProducts($user, $section === 'sale' ? fn ($query) => $query->whereColumn('sale_price', '<', 'regular_price') : null)->limit($limit);

        match ($section) {
            'hajj' => $query
                ->where(function ($query) {
                    $query
                        ->whereHas('collections', fn ($query) => $query->where('slug', 'like', '%hajj%')->orWhere('name', 'like', '%hajj%'))
                        ->orWhereHas('category', fn ($query) => $query->where('slug', 'like', '%hajj%')->orWhere('name', 'like', '%hajj%'))
                        ->orWhere('is_featured', true);
                })
                ->orderByDesc('is_new_arrival')
                ->latest(),
            'sale' => $query->whereHas('variants', fn ($query) => $query->catalogPriced()->whereColumn('sale_price', '<', 'regular_price'))->latest(),
            'new_arrival' => $query->where('is_new_arrival', true)->latest(),
            'new' => $query->where('is_new_arrival', true)->latest(),
            'best_seller' => $query->where('is_best_seller', true)->latest()->orderByDesc('id'),
            'loved' => $query->where(fn ($query) => $query->where('is_best_seller', true)->orWhere('is_featured', true))->orderByDesc('is_best_seller')->latest(),
            default => $query->latest(),
        };

        $products = $query->get();

        if ($products->count() < $limit && ! in_array($section, ['new_arrival', 'best_seller'], true)) {
            $fallback = Product::query()
                ->with($this->productRelations())
                ->withCatalogPrices()
                ->where('status', 'published')
                ->whereNotIn('id', $products->pluck('id'))
                ->latest()
                ->limit($limit - $products->count())
                ->get();

            $products = $products->concat($fallback);
        }

        return $products->map(fn (Product $product) => $this->productCard($product, 'name'))->values();
    }

    private function relatedProducts(Product $product, int $limit)
    {
        return Product::query()
            ->with($this->productRelations())
            ->withCatalogPrices()
            ->where('status', 'published')
            ->where('id', '!=', $product->id)
            ->when($product->category_id, fn ($query) => $query->where('category_id', $product->category_id))
            ->latest()
            ->limit($limit)
            ->get()
            ->map(fn (Product $product) => $this->productCard($product));
    }

    private function recentProducts(Product $product, int $limit)
    {
        return Product::query()
            ->with($this->productRelations())
            ->withCatalogPrices()
            ->where('status', 'published')
            ->where('id', '!=', $product->id)
            ->latest()
            ->limit($limit)
            ->get()
            ->map(fn (Product $product) => $this->productCard($product));
    }

    private function productRelations(): array
    {
        return [
            'category:id,name,slug',
            'collections:id,name,slug',
            'primaryImage:id,product_id,image_url,alt_text',
            'images:id,product_id,image_url,alt_text,sort_order',
            'variants' => fn ($query) => $query
                ->select('id', 'product_id', 'sku', 'color_name', 'color_hex', 'size', 'stock', 'reserved_stock', 'regular_price', 'sale_price', 'image_url', 'is_active')
                ->where('is_active', true)
                ->orderByRaw('(stock - reserved_stock) > 0 desc')
                ->orderBy('color_name')
                ->orderBy('size'),
        ];
    }

    private function productCard(Product $product, string $nameKey = 'title'): array
    {
        $variants = $product->variants;
        $salePrice = $product->catalog_sale_price;
        $basePrice = $product->catalog_regular_price;
        $image = $product->primaryImage?->image_url
            ?? $product->images->first()?->image_url
            ?? $variants->firstWhere('image_url', '!=', null)?->image_url;
        $hoverImage = $product->images
            ->first(fn ($productImage) => $productImage->image_url !== $image)?->image_url
            ?? $variants->first(fn ($variant) => filled($variant->image_url) && $variant->image_url !== $image)?->image_url;

        return [
            'id' => $product->id,
            'slug' => $product->slug,
            $nameKey => $product->name,
            'sku' => $product->sku,
            'price' => $basePrice,
            'sale_price' => $salePrice,
            'image' => $image,
            'hover_image' => $hoverImage,
            'badge' => $this->badge($product),
            'label' => $this->label($product),
            'is_featured' => (bool) $product->is_featured,
            'category' => $product->category?->name,
            'category_slug' => $product->category?->slug,
            'collection' => $product->collections->first()?->name,
            'collection_slug' => $product->collections->first()?->slug,
            'colors' => $variants
                ->filter(fn ($variant) => filled($variant->color_hex))
                ->unique('color_hex')
                ->values()
                ->map(fn ($variant) => [
                    'name' => $variant->color_name,
                    'hex' => $variant->color_hex,
                ]),
            'sizes' => $variants->pluck('size')->filter()->unique()->values(),
            'available_stock' => $variants->sum(fn ($variant) => $variant->regular_price === null ? 0 : max(0, $variant->stock - $variant->reserved_stock)),
            'is_wishlisted' => (bool) ($product->is_wishlisted ?? false),
        ];
    }

    private function productDetail(Product $product, ?User $user = null): array
    {
        $variants = $product->variants;
        $cartQuantities = $this->cartQuantities($product, $user);
        $images = $product->images
            ->map(fn ($image) => [
                'url' => $image->image_url,
                'alt' => $image->alt_text ?? $product->name,
            ])
            ->merge($variants
                ->filter(fn ($variant) => filled($variant->image_url))
                ->unique('image_url')
                ->map(fn ($variant) => [
                    'url' => $variant->image_url,
                    'alt' => trim("{$product->name} {$variant->color_name} {$variant->size}"),
                ]))
            ->unique('url')
            ->values();

        return [
            ...$this->productCard($product),
            'description' => $product->description,
            'images' => $images,
            'variants' => $variants
                ->map(fn ($variant) => [
                    'id' => $variant->id,
                    'sku' => $variant->sku,
                    'color_name' => $variant->color_name,
                    'color_hex' => $variant->color_hex,
                    'size' => $variant->size,
                    'regular_price' => $variant->regular_price !== null ? (float) $variant->regular_price : null,
                    'sale_price' => $variant->discountPrice(),
                    'stock' => $variant->stock,
                    'reserved_stock' => $variant->reserved_stock,
                    'available_stock' => $variant->regular_price === null ? 0 : max(0, $variant->stock - $variant->reserved_stock),
                    'cart_quantity' => (int) ($cartQuantities[$variant->id] ?? 0),
                    'image_url' => $variant->image_url,
                ])
                ->values(),
        ];
    }

    private function cartQuantities(Product $product, ?User $user): array
    {
        if (! $user) {
            return [];
        }

        return CartItem::query()
            ->where('product_id', $product->id)
            ->whereHas('cart', fn ($query) => $query->where('user_id', $user->id))
            ->pluck('quantity', 'product_variant_id')
            ->all();
    }

    private function validatedFilters(Request $request): array
    {
        $priceRules = ['bail', 'nullable', 'integer', 'min:0', 'max:9999999999999'];
        $validator = Validator::make($request->query(), [
            'min_price' => $priceRules,
            'max_price' => $request->filled('min_price') ? [...$priceRules, 'gte:min_price'] : $priceRules,
        ], [
            'max_price.gte' => 'Harga maksimum harus sama dengan atau lebih besar dari harga minimum.',
        ], [
            'min_price' => 'harga minimum',
            'max_price' => 'harga maksimum',
        ]);

        if ($validator->fails()) {
            throw (new ValidationException($validator))
                ->redirectTo(route('list', $request->except('min_price', 'max_price', 'page')));
        }

        $bounds = $validator->validated();
        $search = trim((string) $request->query('search', ''));

        return [
            'search' => $search,
            'category' => (string) $request->query('category', ''),
            'collection' => $search === '' ? (string) $request->query('collection', '') : '',
            'type' => $this->option($request, 'type', ['all', 'featured', 'new_arrival', 'best_seller', 'discount'], 'all'),
            'availability' => $this->option($request, 'availability', ['all', 'in_stock', 'out_of_stock', 'promo'], 'all'),
            'price' => isset($bounds['min_price']) || isset($bounds['max_price']) ? 'all' : $this->option($request, 'price', ['all', 'under_410', '410_830', '830_1200', 'above_1200'], 'all'),
            'min_price' => isset($bounds['min_price']) ? (int) $bounds['min_price'] : null,
            'max_price' => isset($bounds['max_price']) ? (int) $bounds['max_price'] : null,
            'color' => (string) $request->query('color', ''),
            'size' => (string) $request->query('size', ''),
            'sort' => $this->option($request, 'sort', ['featured', 'latest', 'name', 'price', 'best_seller'], 'latest'),
            'order' => $this->option($request, 'order', ['asc', 'desc'], 'desc'),
            'per_page' => min(max((int) $request->query('per_page', 12), 8), 32),
        ];
    }

    private function filterVariants(Builder $query, array $filters): Builder
    {
        $price = ProductVariant::EFFECTIVE_PRICE_SQL;

        return $query
            ->when($filters['min_price'] !== null, fn ($query) => $query->whereRaw("{$price} >= ?", [$filters['min_price']]))
            ->when($filters['max_price'] !== null, fn ($query) => $query->whereRaw("{$price} <= ?", [$filters['max_price']]))
            ->when($filters['price'] === 'under_410', fn ($query) => $query->whereRaw("{$price} < ?", [410000]))
            ->when($filters['price'] === '410_830', fn ($query) => $query->whereRaw("{$price} between ? and ?", [410000, 830000]))
            ->when($filters['price'] === '830_1200', fn ($query) => $query->whereRaw("{$price} between ? and ?", [830000, 1200000]))
            ->when($filters['price'] === 'above_1200', fn ($query) => $query->whereRaw("{$price} > ?", [1200000]))
            ->when($filters['color'] !== '', fn ($query) => $query->whereRaw('lower(color_hex) = ?', [strtolower($filters['color'])]))
            ->when($filters['size'] !== '', fn ($query) => $query->where('size', $filters['size']));
    }

    private function option(Request $request, string $key, array $allowed, string $default): string
    {
        $value = (string) $request->query($key, $default);

        return in_array($value, $allowed, true) ? $value : $default;
    }

    private function applySort($query, string $sort, string $order): void
    {
        match ($sort) {
            'latest' => $query->orderBy('created_at', $order),
            'name' => $query->orderBy('name', $order),
            'price' => $query->orderByRaw('catalog_price is null')->orderBy('catalog_price', $order),
            'best_seller' => $query->orderByDesc('is_best_seller')->orderByDesc('created_at'),
            default => $query->orderByDesc('is_featured')->orderByDesc('is_new_arrival')->orderByDesc('created_at'),
        };

        $query->orderBy('id', $order);
    }

    private function filterOptions(): array
    {
        return [
            'collections' => Collection::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'slug']),
            'sorts' => [
                ['value' => 'latest', 'order' => 'desc', 'label' => 'Newest to Oldest'],
                ['value' => 'latest', 'order' => 'asc', 'label' => 'Oldest to Newest'],
                ['value' => 'name', 'order' => 'asc', 'label' => 'Name: A–Z'],
                ['value' => 'name', 'order' => 'desc', 'label' => 'Name: Z–A'],
                ['value' => 'price', 'order' => 'asc', 'label' => 'Price: Low to High'],
                ['value' => 'price', 'order' => 'desc', 'label' => 'Price: High to Low'],
                ['value' => 'featured', 'order' => 'desc', 'label' => 'Featured'],
                ['value' => 'best_seller', 'order' => 'desc', 'label' => 'Best Seller'],
            ],
        ];
    }

    private function journalPosts()
    {
        return Page::query()
            ->where('is_active', true)
            ->latest()
            ->limit(4)
            ->get(['id', 'title', 'slug', 'type', 'created_at'])
            ->map(fn (Page $page) => [
                'id' => $page->id,
                'title' => $page->title,
                'slug' => $page->slug,
                'type' => $page->type,
                'date' => $page->created_at?->format('M d, Y'),
            ]);
    }

    private function activeBanners(string $placement)
    {
        return Banner::query()
            ->where('is_active', true)
            ->where('placement', $placement)
            ->orderBy('sort_order')
            ->orderByDesc('created_at');
    }

    private function bannerCard(?Banner $banner): ?array
    {
        if (! $banner) {
            return null;
        }

        return [
            'id' => $banner->id,
            'title' => $banner->title,
            'subtitle' => $banner->subtitle,
            'image_desktop_url' => $banner->image_desktop_url,
            'image_mobile_url' => $banner->image_mobile_url,
            'button_text' => $banner->button_text,
            'button_url' => $banner->button_url,
        ];
    }

    private function badge(Product $product): ?string
    {
        if ($product->catalog_sale_price !== null) {
            return 'SALE';
        }

        if ($product->is_new_arrival) {
            return 'NEW';
        }

        if ($product->is_best_seller) {
            return 'BEST SELLER';
        }

        return $product->is_featured ? 'FEATURED' : null;
    }

    private function label(Product $product): ?string
    {
        if ($product->catalog_sale_price !== null && (float) $product->catalog_regular_price > 0) {
            $discount = round((1 - ((float) $product->catalog_sale_price / (float) $product->catalog_regular_price)) * 100);

            return $discount > 0 ? "{$discount}%" : 'SALE';
        }

        return $this->badge($product);
    }
}
