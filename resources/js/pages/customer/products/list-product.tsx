import { Head, Link, router, usePage } from '@inertiajs/react';
import * as Dialog from '@radix-ui/react-dialog';
import {
    ArrowLeft,
    ArrowRight,
    Check,
    ListFilter,
    Search,
    ShoppingBag,
    X,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import ShopProductCard from '@/components/ShopProductCard';
import type { ProductCard } from '@/components/ShopProductCard';
import ShopLayout from '@/layouts/shop-layout';
import { home, list } from '@/routes';

type Filters = {
    search: string;
    category: string;
    collection: string;
    type: string;
    availability: string;
    price: string;
    min_price: number | null;
    max_price: number | null;
    color: string;
    size: string;
    sort: string;
    order: string;
    per_page: number;
};

type CatalogLink = { id: number; name: string; slug: string };
type Sort = { value: string; order: string; label: string };
type AvailabilityCounts = { all: number; in_stock: number; promo: number };

type Props = {
    products: {
        data: ProductCard[];
        current_page: number;
        last_page: number;
        total: number;
    };
    filters: Filters;
    options: {
        collections: CatalogLink[];
        sorts: Sort[];
    };
    availabilityCounts: AvailabilityCounts;
};

const defaultFilters: Filters = {
    search: '',
    category: '',
    collection: '',
    type: 'all',
    availability: 'all',
    price: 'all',
    min_price: null,
    max_price: null,
    color: '',
    size: '',
    sort: 'latest',
    order: 'desc',
    per_page: 12,
};

const primarySorts: Sort[] = [
    { value: 'latest', order: 'desc', label: 'Terbaru' },
    { value: 'best_seller', order: 'desc', label: 'Terlaris' },
    { value: 'price', order: 'asc', label: 'Harga: rendah ke tinggi' },
    { value: 'price', order: 'desc', label: 'Harga: tinggi ke rendah' },
];

const numberFormat = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
});

function catalogUrl(filters: Filters, page = 1) {
    const query = Object.fromEntries(
        Object.entries(filters).filter(
            ([key, value]) => value !== defaultFilters[key as keyof Filters],
        ),
    );

    return list.url({ query: { ...query, ...(page > 1 ? { page } : {}) } });
}

function FilterForm({
    filters,
    counts,
    sorts,
    categoryLinks,
    onApply,
    onSuccess,
}: {
    filters: Filters;
    counts: AvailabilityCounts;
    sorts: Sort[];
    categoryLinks: { label: string; href: string; active: boolean }[];
    onApply: (filters: Filters) => void;
    onSuccess: () => void;
}) {
    const { errors } = usePage().props;
    const [search, setSearch] = useState(filters.search);
    const [minPrice, setMinPrice] = useState(
        filters.min_price?.toString() ?? '',
    );
    const [maxPrice, setMaxPrice] = useState(
        filters.max_price?.toString() ?? '',
    );
    const [error, setError] = useState('');
    const activeSort = `${filters.sort}:${filters.order}`;
    const sortValue = ({ value, order }: Sort) => `${value}:${order}`;
    const legacySort = primarySorts.some(
        (sort) => sortValue(sort) === activeSort,
    )
        ? undefined
        : sorts.find((sort) => sortValue(sort) === activeSort);
    const sortOptions = legacySort
        ? [...primarySorts, legacySort]
        : primarySorts;
    const availability = [
        { value: 'all', label: 'Semua', count: counts.all },
        { value: 'in_stock', label: 'Ready stock', count: counts.in_stock },
        { value: 'promo', label: 'Promo', count: counts.promo },
        ...(filters.availability === 'out_of_stock'
            ? [
                  {
                      value: 'out_of_stock',
                      label: 'Stok habis',
                      count: counts.all - counts.in_stock,
                  },
              ]
            : []),
    ];

    function apply(nextAvailability: string) {
        const min = minPrice === '' ? null : Number(minPrice);
        const max = maxPrice === '' ? null : Number(maxPrice);

        if (min !== null && max !== null && min > max) {
            setError(
                'Harga maksimum harus sama dengan atau lebih besar dari harga minimum.',
            );

            return;
        }

        const term = search.trim();
        onApply({
            ...filters,
            search: term,
            collection: term ? '' : filters.collection,
            availability: nextAvailability,
            price: min !== null || max !== null ? 'all' : filters.price,
            min_price: min,
            max_price: max,
        });
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        apply(filters.availability);
    }

    return (
        <form
            action={list.url()}
            className="shop-filter-form"
            onSubmit={submit}
        >
            <fieldset>
                <legend>Cari</legend>
                <div className="shop-filter-search">
                    <input
                        name="search"
                        type="search"
                        aria-label="Nama produk"
                        placeholder="Nama produk..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                    <button type="submit" aria-label="Cari produk">
                        <Search size={16} aria-hidden="true" />
                    </button>
                </div>
            </fieldset>
            <fieldset>
                <legend>Ketersediaan</legend>
                {availability.map(({ value, label, count }) => (
                    <label key={value} className="shop-filter-radio">
                        <input
                            type="radio"
                            name="availability"
                            value={value}
                            checked={filters.availability === value}
                            onChange={(event) => {
                                if (
                                    event.currentTarget.form?.reportValidity()
                                ) {
                                    apply(value);
                                }
                            }}
                        />
                        <span>{label}</span>
                        <span>({numberFormat.format(count)})</span>
                    </label>
                ))}
            </fieldset>
            <fieldset>
                <legend>Urutkan</legend>
                <select
                    aria-label="Urutkan produk"
                    value={activeSort}
                    onChange={(event) => {
                        const selected = sortOptions.find(
                            (sort) => sortValue(sort) === event.target.value,
                        );

                        if (selected) {
                            onApply({
                                ...filters,
                                sort: selected.value,
                                order: selected.order,
                            });
                        }
                    }}
                >
                    {sortOptions.map((sort) => (
                        <option key={sortValue(sort)} value={sortValue(sort)}>
                            {sort.label}
                        </option>
                    ))}
                </select>
            </fieldset>
            <fieldset>
                <legend>Kategori</legend>
                <nav
                    aria-label="Kategori produk"
                    className="shop-filter-categories"
                >
                    {categoryLinks.map(({ label, href, active }) => (
                        <Link
                            key={href}
                            href={href}
                            aria-current={active ? 'true' : undefined}
                            preserveScroll
                            preserveState
                            onSuccess={onSuccess}
                        >
                            {label}
                            {active && <Check size={14} aria-hidden="true" />}
                        </Link>
                    ))}
                </nav>
            </fieldset>
            <fieldset>
                <legend>Harga</legend>
                <div className="shop-price-fields">
                    <label>
                        Min (Rp)
                        <input
                            name="min_price"
                            type="number"
                            inputMode="numeric"
                            min="0"
                            max="9999999999999"
                            step="1"
                            placeholder="0"
                            value={minPrice}
                            onChange={(event) => {
                                setError('');
                                setMinPrice(event.target.value);
                            }}
                        />
                    </label>
                    <label>
                        Max (Rp)
                        <input
                            name="max_price"
                            type="number"
                            inputMode="numeric"
                            min="0"
                            max="9999999999999"
                            step="1"
                            placeholder="500000"
                            value={maxPrice}
                            onChange={(event) => {
                                setError('');
                                setMaxPrice(event.target.value);
                            }}
                        />
                    </label>
                </div>
                {(error || errors.min_price || errors.max_price) && (
                    <p className="shop-filter-error" role="alert">
                        {error || errors.min_price || errors.max_price}
                    </p>
                )}
                <button
                    type="submit"
                    className="shop-button shop-button-primary"
                >
                    Terapkan
                </button>
            </fieldset>
        </form>
    );
}

function Pagination({
    filters,
    current,
    last,
}: {
    filters: Filters;
    current: number;
    last: number;
}) {
    if (last < 2) {
        return null;
    }

    const start = Math.max(1, current - 2);
    const end = Math.min(last, current + 2);

    return (
        <nav aria-label="Paginasi katalog" className="shop-pagination">
            {current > 1 ? (
                <Link
                    href={catalogUrl(filters, Math.min(current - 1, last))}
                    aria-label="Sebelumnya"
                >
                    <ArrowLeft size={13} aria-hidden="true" />
                    <span>Sebelumnya</span>
                </Link>
            ) : (
                <span aria-disabled="true" aria-label="Sebelumnya">
                    <ArrowLeft size={13} aria-hidden="true" />
                    <span>Sebelumnya</span>
                </span>
            )}
            {Array.from(
                { length: Math.max(0, end - start + 1) },
                (_, index) => {
                    const page = start + index;

                    return page === current ? (
                        <span key={page} aria-current="page">
                            {page}
                        </span>
                    ) : (
                        <Link
                            key={page}
                            href={catalogUrl(filters, page)}
                            aria-label={'Halaman ' + page}
                        >
                            {page}
                        </Link>
                    );
                },
            )}
            {current < last ? (
                <Link
                    href={catalogUrl(filters, current + 1)}
                    aria-label="Berikutnya"
                >
                    <span>Berikutnya</span>
                    <ArrowRight size={13} aria-hidden="true" />
                </Link>
            ) : (
                <span aria-disabled="true" aria-label="Berikutnya">
                    <span>Berikutnya</span>
                    <ArrowRight size={13} aria-hidden="true" />
                </span>
            )}
        </nav>
    );
}

export default function ListProduct({
    products,
    filters,
    options,
    availabilityCounts,
}: Props) {
    const { auth, shop } = usePage<{
        auth: { user: unknown | null };
        shop?: { categories?: CatalogLink[] };
    }>().props;
    const categories = shop?.categories ?? [];
    const [filterOpen, setFilterOpen] = useState(false);
    const category = categories.find(({ slug }) => slug === filters.category);
    const collection = options.collections.find(
        ({ slug }) => slug === filters.collection,
    );
    const typeLabels: Record<string, string> = {
        featured: 'Produk Unggulan',
        new_arrival: 'Produk Baru',
        best_seller: 'Best Sellers',
        discount: 'Promo',
    };
    const title =
        category?.name ??
        collection?.name ??
        typeLabels[filters.type] ??
        'Semua Produk';
    const allCategories = {
        ...filters,
        category: '',
        collection: '',
        type: 'all',
    };
    const categoryLinks = [
        {
            label: 'Semua',
            href: catalogUrl(allCategories),
            active:
                !filters.category &&
                !filters.collection &&
                filters.type === 'all',
        },
        {
            label: 'Promo',
            href: catalogUrl({ ...allCategories, type: 'discount' }),
            active: filters.type === 'discount' && !filters.category,
        },
        ...(collection
            ? [
                  {
                      label: collection.name,
                      href: catalogUrl(filters),
                      active: true,
                  },
              ]
            : []),
        ...categories.map(({ name, slug }) => ({
            label: name,
            href: catalogUrl({ ...allCategories, category: slug }),
            active: filters.category === slug,
        })),
    ];
    const filterKey = JSON.stringify(filters);
    const hasFilters = catalogUrl(filters) !== list.url();
    const hasLegacyFilters =
        filters.color !== '' || filters.size !== '' || filters.price !== 'all';

    function closeFilters() {
        setFilterOpen(false);
    }

    function applyFilters(next: Filters) {
        router.get(
            catalogUrl(next),
            {},
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: closeFilters,
            },
        );
    }

    return (
        <ShopLayout>
            <Head title={title + ' | Katalog Tumbler'} />
            <header className="shop-catalog-header">
                <div className="shop-container">
                    <nav aria-label="Breadcrumb" className="shop-crumb">
                        <Link href={home.url()}>Beranda</Link>
                        <span aria-hidden="true">/</span>
                        <strong aria-current="page">Belanja</strong>
                    </nav>
                    <div className="shop-catalog-title">
                        <h1>{title}</h1>
                        <span aria-live="polite">
                            {numberFormat.format(products.total)} produk
                        </span>
                    </div>
                </div>
            </header>
            <div className="shop-container">
                <div className="shop-catalog-layout">
                    <aside
                        className="shop-catalog-sidebar"
                        aria-label="Filter produk"
                    >
                        <FilterForm
                            key={filterKey}
                            filters={filters}
                            counts={availabilityCounts}
                            sorts={options.sorts}
                            categoryLinks={categoryLinks}
                            onApply={applyFilters}
                            onSuccess={closeFilters}
                        />
                    </aside>
                    <section
                        className="shop-catalog-results"
                        aria-label="Hasil katalog"
                    >
                        <div className="shop-catalog-toolbar">
                            <Dialog.Root
                                open={filterOpen}
                                onOpenChange={setFilterOpen}
                            >
                                <Dialog.Trigger className="shop-filter-trigger">
                                    <ListFilter size={16} aria-hidden="true" />
                                    Filter
                                </Dialog.Trigger>
                                <Dialog.Portal>
                                    <Dialog.Overlay className="shop-overlay" />
                                    <Dialog.Content
                                        className="shop-surface shop-drawer shop-filter-drawer"
                                        aria-describedby={undefined}
                                    >
                                        <div className="shop-filter-head">
                                            <Dialog.Title>Filter</Dialog.Title>
                                            <Dialog.Close
                                                className="shop-icon-button"
                                                aria-label="Tutup filter"
                                            >
                                                <X size={19} />
                                            </Dialog.Close>
                                        </div>
                                        <FilterForm
                                            key={filterKey}
                                            filters={filters}
                                            counts={availabilityCounts}
                                            sorts={options.sorts}
                                            categoryLinks={categoryLinks}
                                            onApply={applyFilters}
                                            onSuccess={closeFilters}
                                        />
                                    </Dialog.Content>
                                </Dialog.Portal>
                            </Dialog.Root>
                            {hasLegacyFilters && (
                                <Link
                                    className="shop-reset-filters"
                                    href={catalogUrl({
                                        ...filters,
                                        color: '',
                                        size: '',
                                        price: 'all',
                                    })}
                                    preserveScroll
                                >
                                    Hapus filter tambahan
                                </Link>
                            )}
                            <span>
                                Halaman {products.current_page} /{' '}
                                {products.last_page}
                            </span>
                        </div>
                        {products.data.length > 0 ? (
                            <div className="shop-product-grid">
                                {products.data.map((product) => (
                                    <ShopProductCard
                                        key={
                                            product.id +
                                            ':' +
                                            String(product.is_wishlisted)
                                        }
                                        product={product}
                                        isAuthenticated={Boolean(auth.user)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="shop-catalog-empty">
                                <ShoppingBag size={42} aria-hidden="true" />
                                <h2>Produk tidak ditemukan</h2>
                                {hasFilters && (
                                    <Link
                                        href={list.url()}
                                        className="shop-button"
                                    >
                                        Atur ulang filter
                                    </Link>
                                )}
                            </div>
                        )}
                        <Pagination
                            filters={filters}
                            current={products.current_page}
                            last={products.last_page}
                        />
                    </section>
                </div>
            </div>
        </ShopLayout>
    );
}
