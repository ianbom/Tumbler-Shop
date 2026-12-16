import { Head, Link } from '@inertiajs/react';
import {
    Calendar,
    Heart,
    LayoutGrid,
    List,
    Plus,
    SlidersHorizontal,
} from 'lucide-react';
import { useState } from 'react';
import { useDemo } from '@/components/admin/demo';
import {
    ExportButton,
    money,
    Overview,
    Stars,
    useProducts,
} from '@/components/admin/products/catalog';
import type { Product } from '@/components/admin/products/catalog';
import { SearchBox } from '@/components/admin/shared';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { create } from '@/routes/admin/products';
const toggle = <T,>(list: T[], item: T) =>
    list.includes(item) ? list.filter((v) => v !== item) : [...list, item];
const dateLabel = (s: string) =>
    new Date(s + 'T12:00:00').toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
export default function Shop() {
    const [products] = useProducts(),
        [query, search] = useState(''),
        [sort, sortBy] = useState('Top Rated'),
        [list, layout] = useState(false),
        [cat, category] = useState(''),
        [brands, brand] = useState<string[]>([]),
        [ratings, rate] = useState<number[]>([]),
        [low, min] = useState(0),
        [high, max] = useState(30),
        [favorites, favorite] = useDemo<number[]>('favorite-products', []),
        [opened, open] = useState<Product | null>(null),
        [mobile, filters] = useState(false),
        [dates, calendar] = useState(false),
        [from, setFrom] = useState('2026-11-19'),
        [to, setTo] = useState('2026-12-16');
    const items = products.filter((p) => p.publication !== 'Archived');
    const result = items
        .filter(
            (p) =>
                (!cat || cat === p.category) &&
                (!brands.length || brands.includes(p.brand)) &&
                (!ratings.length || p.rating >= Math.min(...ratings)) &&
                p.price >= low &&
                p.price <= high &&
                p.productName.toLowerCase().includes(query.toLowerCase()),
        )
        .sort((a, b) =>
            sort === 'Top Rated'
                ? b.rating - a.rating
                : sort === 'Price: Low to High'
                  ? a.price - b.price
                  : sort === 'Price: High to Low'
                    ? b.price - a.price
                    : a.productName.localeCompare(b.productName),
        );
    const controls = (
        <>
            <section className="space-y-3 border-b py-6">
                <strong>Price Range</strong>
                <div className="relative my-4 h-2 rounded-full bg-muted">
                    <div
                        className="absolute h-2 rounded-full bg-primary"
                        style={{
                            left: (low / 30) * 100 + '%',
                            right: ((30 - high) / 30) * 100 + '%',
                        }}
                    />
                    {[false, true].map((upper) => (
                        <input
                            key={String(upper)}
                            aria-label={
                                upper ? 'Maximum price' : 'Minimum price'
                            }
                            className="pointer-events-none absolute inset-x-0 top-1/2 h-2 w-full -translate-y-1/2 appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:bg-background [&::-webkit-slider-thumb]:shadow"
                            type="range"
                            min="0"
                            max="30"
                            value={upper ? high : low}
                            onChange={(e) =>
                                upper
                                    ? max(Math.max(low, +e.target.value))
                                    : min(Math.min(high, +e.target.value))
                            }
                        />
                    ))}
                </div>
                <p className="pt-1 text-muted-foreground">
                    ${low} - ${high}
                </p>
            </section>
            <section className="border-b py-6">
                <strong>Category</strong>
                <div className="mt-3">
                    {[...new Set(items.map((p) => p.category))].map((c) => (
                        <button
                            key={c}
                            className={
                                'flex w-full justify-between rounded-lg px-2 py-2 ' +
                                (cat === c
                                    ? 'bg-muted text-primary'
                                    : 'text-muted-foreground')
                            }
                            onClick={() => category(cat === c ? '' : c)}
                        >
                            {c}
                            <span>
                                {items.filter((p) => p.category === c).length}
                            </span>
                        </button>
                    ))}
                </div>
            </section>
            <section className="border-b py-6">
                <strong>Brands</strong>
                <div className="mt-3 grid gap-2">
                    {[...new Set(items.map((p) => p.brand))].map((b) => (
                        <label key={b} className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={brands.includes(b)}
                                onChange={() => brand(toggle(brands, b))}
                            />
                            {b}
                            <span className="ml-auto text-muted-foreground">
                                {items.filter((p) => p.brand === b).length}
                            </span>
                        </label>
                    ))}
                </div>
            </section>
            <section className="pt-6">
                <strong>Ratings</strong>
                <div className="mt-3 grid gap-2">
                    {[5, 4, 3, 2, 1].map((r) => (
                        <label key={r} className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={ratings.includes(r)}
                                onChange={() => rate(toggle(ratings, r))}
                            />
                            <Stars value={r} />
                            {r < 5 && (
                                <span className="text-muted-foreground">
                                    and up
                                </span>
                            )}
                            <span className="ml-auto text-muted-foreground">
                                {items.filter((p) => p.rating >= r).length}
                            </span>
                        </label>
                    ))}
                </div>
            </section>
        </>
    );

    return (
        <>
            <Head title="Shop" />
            <div className="ka-title">
                <h1>Shop</h1>
                <div className="flex flex-wrap gap-2 max-sm:w-full">
                    <button
                        className="ka-btn"
                        aria-label="Date range"
                        onClick={() => calendar(true)}
                    >
                        <Calendar size={16} />
                        <span className="hidden font-normal sm:inline">
                            {dateLabel(from)} – {dateLabel(to)}
                        </span>
                    </button>
                    <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:[&>*]:flex-1">
                        <ExportButton items={result} />
                        <Link href={create()} className="ka-btn primary">
                            <Plus size={16} />
                            Add New Product
                        </Link>
                    </div>
                </div>
            </div>
            <div className="flex items-start gap-4">
                <aside className="ka-card hidden w-[280px] shrink-0 p-6 lg:block">
                    <h2 className="flex items-center gap-2 border-b text-base">
                        <SlidersHorizontal size={16} />
                        Filters
                    </h2>
                    {controls}
                </aside>
                <div className="min-w-0 flex-1">
                    <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                        <div className="flex gap-2 max-sm:w-full max-sm:[&>label]:flex-1">
                            <button
                                className="ka-btn lg:hidden!"
                                onClick={() => filters(true)}
                            >
                                <SlidersHorizontal size={15} />
                                Filters
                            </button>
                            <SearchBox value={query} set={search} />
                        </div>
                        <span className="text-muted-foreground">
                            Showing {result.length ? '1–' + result.length : '0'}{' '}
                            of {items.length} results
                        </span>
                        <div className="ml-auto flex items-center gap-2 max-sm:w-full">
                            <span className="hidden text-muted-foreground sm:inline">
                                Sort by:
                            </span>
                            <select
                                aria-label="Sort by"
                                className="ka-input max-sm:flex-1"
                                value={sort}
                                onChange={(e) => sortBy(e.target.value)}
                            >
                                {[
                                    'Top Rated',
                                    'Price: Low to High',
                                    'Price: High to Low',
                                    'Name A-Z',
                                ].map((s) => (
                                    <option key={s}>{s}</option>
                                ))}
                            </select>
                            <div className="flex overflow-hidden rounded-full border">
                                {[false, true].map((v) => (
                                    <button
                                        key={String(v)}
                                        aria-label={
                                            v ? 'List view' : 'Grid view'
                                        }
                                        aria-pressed={list === v}
                                        className={
                                            'grid size-8 place-items-center ' +
                                            (list === v ? 'bg-muted' : '')
                                        }
                                        onClick={() => layout(v)}
                                    >
                                        {v ? (
                                            <List size={16} />
                                        ) : (
                                            <LayoutGrid size={16} />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div
                        className={
                            'grid gap-4 ' +
                            (list
                                ? ''
                                : 'sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4')
                        }
                    >
                        {result.map((p) => (
                            <article
                                key={p.id}
                                className={
                                    'ka-card relative overflow-hidden ' +
                                    (list ? 'flex items-center' : '')
                                }
                            >
                                <button
                                    onClick={() => open(p)}
                                    className={
                                        'block ' +
                                        (list
                                            ? 'w-32 shrink-0 sm:w-40'
                                            : 'w-full')
                                    }
                                >
                                    <img
                                        alt={p.productName}
                                        src={p.productImage}
                                        className="aspect-square w-full object-cover"
                                    />
                                </button>
                                <button
                                    aria-label={'Favorite ' + p.productName}
                                    aria-pressed={favorites.includes(p.id)}
                                    onClick={() =>
                                        favorite((prev) => toggle(prev, p.id))
                                    }
                                    className="absolute top-3 right-3 grid size-9 place-items-center rounded-full border bg-background shadow-sm"
                                >
                                    <Heart
                                        size={16}
                                        className={
                                            favorites.includes(p.id)
                                                ? 'fill-primary text-primary'
                                                : ''
                                        }
                                    />
                                </button>
                                <div className="space-y-3 px-6 pt-4 pb-6">
                                    <button
                                        className="text-left text-base"
                                        onClick={() => open(p)}
                                    >
                                        {p.productName}
                                    </button>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <strong className="text-base">
                                            {money(p.price)}
                                        </strong>
                                        {p.oldPrice > p.price && (
                                            <>
                                                <del className="text-muted-foreground">
                                                    {money(p.oldPrice)}
                                                </del>
                                                <span className="font-medium text-primary">
                                                    {Math.round(
                                                        100 *
                                                            (1 -
                                                                p.price /
                                                                    p.oldPrice),
                                                    )}
                                                    % off
                                                </span>
                                            </>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Stars value={p.rating} />
                                        {p.rating.toFixed(1)}
                                        <span className="text-muted-foreground">
                                            {p.reviews} Reviews
                                        </span>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                    {!result.length && (
                        <p className="ka-card p-6 text-center">
                            No products found
                        </p>
                    )}
                </div>
            </div>
            <Overview product={opened} onClose={() => open(null)} />
            <Sheet open={mobile} onOpenChange={filters}>
                <SheetContent
                    side="left"
                    className="ka overflow-y-auto p-6"
                    aria-describedby={undefined}
                >
                    <SheetTitle>Filters</SheetTitle>
                    {controls}
                </SheetContent>
            </Sheet>
            <Dialog open={dates} onOpenChange={calendar}>
                <DialogContent className="ka" aria-describedby={undefined}>
                    <DialogTitle>Date range</DialogTitle>
                    <label>
                        From{' '}
                        <input
                            className="ka-input"
                            type="date"
                            value={from}
                            max={to}
                            onChange={(e) =>
                                e.target.value && setFrom(e.target.value)
                            }
                        />
                    </label>
                    <label>
                        To{' '}
                        <input
                            className="ka-input"
                            type="date"
                            value={to}
                            min={from}
                            onChange={(e) =>
                                e.target.value && setTo(e.target.value)
                            }
                        />
                    </label>
                    <button
                        className="ka-btn primary"
                        onClick={() => calendar(false)}
                    >
                        Apply
                    </button>
                </DialogContent>
            </Dialog>
        </>
    );
}
