import { Head, Link } from '@inertiajs/react';
import {
    ArrowUpDown,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Download,
    Ellipsis,
    Plus,
    Upload,
} from 'lucide-react';
import { useState } from 'react';
import { notify } from '@/components/admin/demo';
import {
    downloadProducts,
    money,
    Overview,
    SearchBox,
    useProducts,
} from '@/components/admin/products/catalog';
import type { Product } from '@/components/admin/products/catalog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { create, show } from '@/routes/admin/products';

const stats = [
    ['Total Menu', '56', '10', 'Menu this month'],
    ['Item Sales', '969', '20', 'Sales this month'],
    ['Stock Items', '1101', '25.9', 'Items in stock'],
    ['Out of Stock', '17', '5.6', 'Out of stock items'],
];
const columns = [
    ['Product', 'productName'],
    ['Category', 'category'],
    ['Price', 'price'],
    ['Stock', 'stock'],
    ['Status', 'status'],
] as const;
export default function Products() {
    const [items, setItems] = useProducts(),
        [query, setQuery] = useState(''),
        [tab, setTab] = useState('All Products'),
        [sort, order] = useState<{
            key: (typeof columns)[number][1];
            dir: number;
        } | null>(null),
        [page, setPage] = useState(1),
        [size, setSize] = useState(10),
        [selected, select] = useState<number[]>([]),
        [opened, open] = useState<Product | null>(null);
    const filtered = items.filter(
        (p) =>
            (tab === 'All Products' || p.status === tab) &&
            [p.productName, p.category]
                .join(' ')
                .toLowerCase()
                .includes(query.toLowerCase()),
    );

    if (sort) {
        filtered.sort((a, b) => {
            const x = a[sort.key],
                y = b[sort.key];

            return (
                (typeof x === 'number' && typeof y === 'number'
                    ? x - y
                    : String(x).localeCompare(String(y))) * sort.dir
            );
        });
    }

    const pages = Math.max(1, Math.ceil(filtered.length / size)),
        active = Math.min(page, pages),
        start = (active - 1) * size,
        visible = filtered.slice(start, start + size),
        exported = selected.length
            ? items.filter((p) => selected.includes(p.id))
            : filtered;
    async function importFile(file?: File) {
        if (!file) {
            return;
        }

        try {
            const validImage = (src: unknown) =>
                typeof src === 'string' &&
                /^(?:\/img\/admin\/catalog\/\d+\.webp$|\/favicon\.svg$|data:image\/(?:png|jpe?g|webp|gif|avif);base64,)/i.test(
                    src,
                );
            const input: unknown = JSON.parse(await file.text());

            if (
                !Array.isArray(input) ||
                !input.length ||
                !input.every(
                    (p) =>
                        p &&
                        [
                            'productName',
                            'category',
                            'brand',
                            'status',
                            'productImage',
                        ].every((k) => typeof p[k] === 'string') &&
                        [
                            'stock',
                            'price',
                            'rating',
                            'reviews',
                            'oldPrice',
                        ].every(
                            (k) =>
                                typeof p[k] === 'number' &&
                                Number.isFinite(p[k]) &&
                                p[k] >= 0,
                        ) &&
                        validImage(p.productImage) &&
                        (p.images === undefined ||
                            (Array.isArray(p.images) &&
                                p.images.every(validImage))) &&
                        (p.variants === undefined ||
                            (Array.isArray(p.variants) &&
                                p.variants.every(
                                    (v: unknown) =>
                                        v &&
                                        typeof v === 'object' &&
                                        'value' in v &&
                                        typeof v.value === 'string',
                                ))) &&
                        [
                            'sku',
                            'description',
                            'publication',
                            'barcode',
                            'subcategory',
                        ].every(
                            (k) =>
                                p[k] === undefined || typeof p[k] === 'string',
                        ),
                )
            ) {
                throw Error();
            }

            setItems((prev) => {
                const max = Math.max(0, ...prev.map((p) => p.id));

                return [
                    ...input.map((p, i) => ({ ...p, id: max + i + 1 })),
                    ...prev,
                ];
            });
            notify('Products imported');
        } catch {
            notify('Choose a valid exported products JSON file');
        }
    }

    return (
        <>
            <Head title="Products" />
            <div className="ka-title">
                <h1 className="font-semibold">Products</h1>
                <div className="flex flex-wrap gap-2 max-sm:max-w-72">
                    <label className="ka-btn cursor-pointer">
                        <Upload size={16} />
                        Import
                        <input
                            className="sr-only"
                            type="file"
                            accept=".json"
                            onChange={(e) => {
                                void importFile(e.target.files?.[0]);
                                e.target.value = '';
                            }}
                        />
                    </label>
                    <DropdownMenu>
                        <DropdownMenuTrigger className="ka-btn">
                            <Download size={16} />
                            Export
                            <ChevronDown size={14} />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            {['csv', 'json'].map((format) => (
                                <DropdownMenuItem
                                    key={format}
                                    onClick={() =>
                                        downloadProducts(exported, format)
                                    }
                                >
                                    {format.toUpperCase()}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <Link href={create()} className="ka-btn primary">
                        <Plus size={15} />
                        Add Product
                    </Link>
                </div>
            </div>
            <div className="my-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map(([title, value, change, caption]) => (
                    <section key={title} className="ka-card p-6">
                        <p className="text-muted-foreground">{title}</p>
                        <strong className="mt-2 block text-3xl">{value}</strong>
                        <p className="mt-4 flex flex-wrap items-center gap-2">
                            <span className="rounded-full px-2">
                                +{change} ↗
                            </span>
                            <span className="text-muted-foreground">
                                {caption}
                            </span>
                        </p>
                    </section>
                ))}
            </div>
            <section className="ka-card min-w-0 overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 p-6">
                    <SearchBox
                        value={query}
                        set={(s) => {
                            setQuery(s);
                            setPage(1);
                        }}
                        placeholder="Search Products..."
                        wide
                    />
                    <div className="flex max-w-full gap-0 overflow-x-auto rounded-full bg-muted p-1">
                        {[
                            'All Products',
                            'In Stock',
                            'Low Stock',
                            'Out of Stock',
                        ].map((t) => (
                            <button
                                className={
                                    'shrink-0 rounded-full px-3 py-1 ' +
                                    (tab === t
                                        ? 'bg-background'
                                        : 'text-muted-foreground')
                                }
                                key={t}
                                onClick={() => {
                                    setTab(t);
                                    setPage(1);
                                }}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="ka-table min-w-[750px] text-left">
                        <thead className="bg-muted">
                            <tr>
                                <th className="w-14 pl-6!">
                                    <input
                                        aria-label="Select all visible products"
                                        type="checkbox"
                                        checked={
                                            visible.length > 0 &&
                                            visible.every((p) =>
                                                selected.includes(p.id),
                                            )
                                        }
                                        onChange={(e) =>
                                            select(
                                                e.target.checked
                                                    ? [
                                                          ...new Set([
                                                              ...selected,
                                                              ...visible.map(
                                                                  (p) => p.id,
                                                              ),
                                                          ]),
                                                      ]
                                                    : selected.filter(
                                                          (id) =>
                                                              !visible.some(
                                                                  (p) =>
                                                                      p.id ===
                                                                      id,
                                                              ),
                                                      ),
                                            )
                                        }
                                    />
                                </th>
                                {columns.map(([label, key]) => (
                                    <th key={key}>
                                        <button
                                            className="inline-flex items-center gap-1"
                                            onClick={() =>
                                                order({
                                                    key,
                                                    dir:
                                                        sort?.key === key
                                                            ? -sort.dir
                                                            : 1,
                                                })
                                            }
                                        >
                                            {label}
                                            <ArrowUpDown size={14} />
                                        </button>
                                    </th>
                                ))}
                                <th className="pr-6! text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visible.map((p) => (
                                <tr key={p.id}>
                                    <td className="pl-6!">
                                        <input
                                            type="checkbox"
                                            aria-label={
                                                'Select ' + p.productName
                                            }
                                            checked={selected.includes(p.id)}
                                            onChange={(e) =>
                                                select(
                                                    e.target.checked
                                                        ? [...selected, p.id]
                                                        : selected.filter(
                                                              (id) =>
                                                                  id !== p.id,
                                                          ),
                                                )
                                            }
                                        />
                                    </td>
                                    <td className="py-3!">
                                        <button
                                            className="flex items-center gap-3"
                                            onClick={() => open(p)}
                                        >
                                            <img
                                                src={p.productImage}
                                                alt=""
                                                className="size-12 rounded-xl object-cover"
                                            />
                                            {p.productName}
                                        </button>
                                    </td>
                                    <td>{p.category}</td>
                                    <td>{money(p.price)}</td>
                                    <td>{p.stock}</td>
                                    <td>{p.status}</td>
                                    <td className="pr-6! text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger
                                                aria-label={
                                                    'Actions for ' +
                                                    p.productName
                                                }
                                                className="inline-grid size-8 place-items-center"
                                            >
                                                <Ellipsis size={16} />
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                <DropdownMenuItem
                                                    onClick={() => open(p)}
                                                >
                                                    Product Overview
                                                </DropdownMenuItem>
                                                <DropdownMenuItem asChild>
                                                    <Link href={show(p.id)}>
                                                        Full View
                                                    </Link>
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </td>
                                </tr>
                            ))}
                            {!visible.length && (
                                <tr>
                                    <td colSpan={7} className="text-center">
                                        No products found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <footer className="flex flex-wrap items-center justify-between gap-3 p-6">
                    <div className="flex items-center gap-2">
                        <select
                            aria-label="Rows per page"
                            className="ka-input bg-muted"
                            value={size}
                            onChange={(e) => {
                                setSize(+e.target.value);
                                setPage(1);
                            }}
                        >
                            {[5, 10, 20, 50].map((n) => (
                                <option key={n}>{n}</option>
                            ))}
                        </select>
                        Showing {filtered.length ? start + 1 : 0}–
                        {Math.min(start + size, filtered.length)} of{' '}
                        {filtered.length}
                    </div>
                    <div className="flex gap-1">
                        {[
                            [ChevronsLeft, 1, 'First'],
                            [ChevronLeft, active - 1, 'Previous'],
                            ...Array.from({ length: pages }, (_, i) => [
                                null,
                                i + 1,
                                String(i + 1),
                            ]),
                            [ChevronRight, active + 1, 'Next'],
                            [ChevronsRight, pages, 'Last'],
                        ].map(([symbol, n, label]) => {
                            const Icon = symbol as typeof ChevronLeft | null;
                            const target = Number(n);

                            return (
                                <button
                                    key={String(label)}
                                    aria-label={String(label)}
                                    className={
                                        'ka-btn size-9 p-0! ' +
                                        (!Icon && target === active
                                            ? 'primary'
                                            : '')
                                    }
                                    disabled={
                                        !!Icon &&
                                        (target === active ||
                                            target < 1 ||
                                            target > pages)
                                    }
                                    onClick={() => setPage(target)}
                                >
                                    {Icon ? <Icon size={15} /> : target}
                                </button>
                            );
                        })}
                    </div>
                </footer>
            </section>
            <Overview product={opened} onClose={() => open(null)} />
        </>
    );
}
