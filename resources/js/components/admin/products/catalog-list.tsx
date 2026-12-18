import { router } from '@inertiajs/react';
import {
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { SearchBox } from '@/components/admin/shared';

export type CatalogPage<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

export function ActiveBadge({ active }: { active: boolean }) {
    return (
        <span
            className={
                'inline-block rounded-full px-2 py-0.5 text-xs font-medium ' +
                (active
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800')
            }
        >
            {active ? 'Active' : 'Inactive'}
        </span>
    );
}

export default function CatalogList({
    label,
    url,
    page,
    filters,
    columns,
    cards,
    controls,
    selection,
    clearSelection,
    children,
}: {
    label:
        | 'Products'
        | 'Variants'
        | 'Categories'
        | 'Recipients'
        | 'Banners'
        | 'Vouchers'
        | 'Flash Sales';
    url: string;
    page: CatalogPage<unknown>;
    filters: Record<string, string>;
    columns: readonly (readonly [string, string])[];
    cards?: readonly (readonly [string, number, number, string])[];
    controls?: ReactNode;
    selection?: ReactNode;
    clearSelection?: () => void;
    children: ReactNode;
}) {
    const { current_page: active, last_page: pages, per_page: size } = page;
    const tabs =
        label !== 'Products' && label !== 'Variants'
            ? {
                  ['All ' + label]: '',
                  Active: 'active',
                  Inactive: 'inactive',
                  ...(label === 'Categories' ? { Empty: 'empty' } : {}),
              }
            : {
                  ['All ' + label]: '',
                  'In Stock': 'in_stock',
                  'Low Stock': 'low_stock',
                  'Out of Stock': 'sold_out',
              };
    const [query, setQuery] = useState(filters.search);
    const timer = useRef<number | undefined>(undefined);
    useEffect(() => () => window.clearTimeout(timer.current), []);
    function visit(params: Record<string, number | string>, search = query) {
        window.clearTimeout(timer.current);
        clearSelection?.();
        router.get(
            url,
            {
                ...Object.fromEntries(
                    Object.entries(filters).filter(([, v]) => v),
                ),
                search,
                per_page: size,
                ...params,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    return (
        <>
            {cards && (
                <div className="my-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {cards.map(([title, value, count, caption]) => (
                        <section key={title} className="ka-card p-6">
                            <p className="text-muted-foreground">{title}</p>
                            <strong className="mt-2 block text-3xl">
                                {value}
                            </strong>
                            <p className="mt-4 flex flex-wrap items-center gap-2">
                                <span className="rounded-full px-2 font-medium">
                                    {count}
                                </span>
                                <span className="text-muted-foreground">
                                    {caption}
                                </span>
                            </p>
                        </section>
                    ))}
                </div>
            )}
            <section className="ka-card min-w-0 overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 p-6">
                    <div className="flex min-w-[min(100%,20rem)] flex-1 items-center gap-2 [&>label]:min-w-0">
                        <SearchBox
                            value={query}
                            set={(s) => {
                                clearSelection?.();
                                setQuery(s);
                                window.clearTimeout(timer.current);
                                timer.current = window.setTimeout(
                                    () => visit({}, s),
                                    300,
                                );
                            }}
                            placeholder={`Search ${label}...`}
                            wide
                        />
                        {filters.category_id && (
                            <button
                                className="ka-btn"
                                onClick={() => visit({ category_id: '' })}
                            >
                                Clear category
                            </button>
                        )}
                        {controls}
                        {label === 'Vouchers' && (
                            <select
                                aria-label="Discount type"
                                className="ka-input max-w-32"
                                value={filters.discount_type}
                                onChange={(e) =>
                                    visit({ discount_type: e.target.value })
                                }
                            >
                                <option value="">All types</option>
                                <option value="fixed">Fixed</option>
                                <option value="percentage">Percentage</option>
                            </select>
                        )}
                        {label === 'Variants' && (
                            <select
                                aria-label="Variant status"
                                className="ka-input"
                                value={filters.status}
                                onChange={(e) =>
                                    visit({ status: e.target.value })
                                }
                            >
                                <option value="">All statuses</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        )}
                    </div>
                    {label !== 'Flash Sales' && (
                        <div className="flex max-w-full gap-0 overflow-x-auto rounded-full bg-muted p-1">
                            {Object.entries(tabs).map(([t, availability]) => (
                                <button
                                    aria-pressed={
                                        filters.availability === availability
                                    }
                                    className={
                                        'shrink-0 rounded-full px-3 py-1 font-medium ' +
                                        (filters.availability === availability
                                            ? 'bg-background'
                                            : 'text-muted-foreground')
                                    }
                                    key={t}
                                    onClick={() => visit({ availability })}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
                <div className="overflow-x-auto">
                    <table className="ka-table min-w-[750px] text-left [&_th]:text-sm">
                        <thead className="bg-muted">
                            <tr>
                                {selection}
                                {columns.map(([label, key]) => (
                                    <th
                                        key={key}
                                        aria-sort={
                                            filters.sort !== key
                                                ? undefined
                                                : filters.direction === 'asc'
                                                  ? 'ascending'
                                                  : 'descending'
                                        }
                                    >
                                        <button
                                            className="inline-flex items-center gap-1"
                                            onClick={() =>
                                                visit({
                                                    sort: key,
                                                    direction:
                                                        filters.sort === key &&
                                                        filters.direction ===
                                                            'asc'
                                                            ? 'desc'
                                                            : 'asc',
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
                            {children}
                            {!page.data.length && (
                                <tr>
                                    <td
                                        colSpan={
                                            columns.length + (selection ? 2 : 1)
                                        }
                                        className="text-center"
                                    >
                                        No {label.toLowerCase()} found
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
                            onChange={(e) =>
                                visit({ per_page: +e.target.value })
                            }
                        >
                            {[5, 10, 20, 50].map((n) => (
                                <option key={n}>{n}</option>
                            ))}
                        </select>
                        Showing {page.from ?? 0}–{page.to ?? 0} of {page.total}
                    </div>
                    <div className="flex max-w-full flex-wrap gap-1">
                        {[
                            [ChevronsLeft, 1, 'First'],
                            [ChevronLeft, active - 1, 'Previous'],
                            ...Array.from(
                                { length: Math.min(pages, 5) },
                                (_, i) =>
                                    Math.max(
                                        1,
                                        Math.min(active - 2, pages - 4),
                                    ) + i,
                            ).map((n) => [null, n, String(n)]),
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
                                    onClick={() => {
                                        visit({ page: target });
                                    }}
                                >
                                    {Icon ? <Icon size={15} /> : target}
                                </button>
                            );
                        })}
                    </div>
                </footer>
            </section>
        </>
    );
}
