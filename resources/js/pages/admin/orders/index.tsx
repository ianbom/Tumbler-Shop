import { Link, router } from '@inertiajs/react';
import {
    ArrowUpDown,
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { OrderBadge } from '@/components/admin/order-badge';
import { Find, money, Tabs, title } from '@/components/admin/shared';
import type { OrderRow } from '@/data/admin/orders';
import { index, show } from '@/routes/admin/orders';

const columns = ['id', 'product', 'date', 'price', 'amount', 'status'] as const;
const tabs: Record<string, string> = {
    All: '',
    Completed: 'completed',
    Pending: 'pending_payment',
    Cancelled: 'cancelled',
};

type Props = {
    orders: {
        data: OrderRow[];
        current_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
        last_page: number;
    };
    filters: {
        search: string | null;
        status: string | null;
        period: string;
        sort: string;
        direction: string;
        per_page: number;
        page?: number;
    };
    orderStatuses: string[];
    stats: { count: number; change: number | null }[];
};
export default function Orders({
    orders,
    filters,
    stats,
    orderStatuses,
}: Props) {
    const { data: visible, current_page: page, per_page: size } = orders;
    const [query, search] = useState(filters.search ?? '');
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    const tab =
        Object.keys(tabs).find((t) => tabs[t] === (filters.status ?? '')) ?? '';
    function visit(patch: Partial<Props['filters']>) {
        clearTimeout(timer.current);
        router.get(
            index.url(),
            { ...filters, page: 1, search: query, ...patch },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }
    function select(t: string) {
        visit({ status: tabs[t] });
    }
    function sort(key: string) {
        visit({
            sort: key,
            direction:
                filters.sort === key && filters.direction === 'asc'
                    ? 'desc'
                    : 'asc',
        });
    }

    return (
        <>
            <div className="ka-title">
                <h1 className="font-bold">Orders</h1>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    'Total orders',
                    'Pending orders',
                    'Completed orders',
                    'Cancelled orders',
                ].map((t, i) => (
                    <button
                        key={t}
                        className="ka-card p-6"
                        onClick={() =>
                            select(
                                ['All', 'Pending', 'Completed', 'Cancelled'][i],
                            )
                        }
                    >
                        <span className="ka-between font-medium text-muted-foreground">
                            {t}
                            <ArrowUpRight size={16} />
                        </span>
                        <span className="ka-between mt-5">
                            <b className="text-3xl font-bold">
                                {stats[i].count.toLocaleString('en-US')}
                            </b>
                            <span className="text-xs">
                                <span
                                    className={
                                        (stats[i].change ?? 0) < 0
                                            ? 'text-sm font-medium text-red-500'
                                            : 'text-sm font-medium text-green-600'
                                    }
                                >
                                    {stats[i].change === null
                                        ? '—'
                                        : (stats[i].change < 0
                                              ? '↘ '
                                              : stats[i].change > 0
                                                ? '↗ '
                                                : '') +
                                          Math.abs(stats[i].change) +
                                          '%'}
                                </span>
                                <br />
                                From last {filters.period.toLowerCase()}
                            </span>
                        </span>
                    </button>
                ))}
            </div>
            <section className="ka-card">
                <div className="ka-title p-6 pb-4">
                    <Tabs
                        items={Object.keys(tabs)}
                        value={tab}
                        onChange={select}
                    />
                    <div className="flex min-w-0 flex-wrap gap-2">
                        <Find
                            value={query}
                            onChange={(v) => {
                                search(v);
                                clearTimeout(timer.current);
                                timer.current = setTimeout(
                                    () => visit({ search: v }),
                                    300,
                                );
                            }}
                        />
                        <select
                            aria-label="Filter by order status"
                            className="ka-input"
                            value={filters.status ?? ''}
                            onChange={(event) =>
                                visit({ status: event.target.value })
                            }
                        >
                            <option value="">All statuses</option>
                            {orderStatuses.map((status) => (
                                <option key={status} value={status}>
                                    {title(status)}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="ka-table [&_td]:py-3">
                        <thead>
                            <tr>
                                {columns.map((key) => (
                                    <th key={key}>
                                        <button
                                            className="flex items-center gap-1 capitalize"
                                            onClick={() => sort(key)}
                                        >
                                            {key === 'id' ? 'Order ID' : key}
                                            <ArrowUpDown size={13} />
                                        </button>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {visible.map((r) => (
                                <tr key={r.id}>
                                    <td>
                                        <Link
                                            className="font-medium"
                                            href={show(r.key)}
                                        >
                                            #{r.id}
                                        </Link>
                                    </td>
                                    <td>
                                        <Link
                                            className="flex items-center gap-3 font-medium"
                                            href={show(r.key)}
                                        >
                                            {r.image ? (
                                                <img
                                                    src={r.image}
                                                    alt=""
                                                    className="size-10 shrink-0 rounded-xl object-cover"
                                                />
                                            ) : (
                                                <span className="size-10 shrink-0 rounded-xl bg-muted" />
                                            )}
                                            {r.product}
                                        </Link>
                                    </td>
                                    <td>{r.date}</td>
                                    <td>{money(r.price)}</td>
                                    <td>{r.amount}</td>
                                    <td>
                                        <OrderBadge status={r.status} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {!visible.length && (
                        <p className="p-8 text-center">No matching orders</p>
                    )}
                </div>
                <div className="ka-title border-t p-6 text-muted-foreground">
                    Showing {orders.from ?? 0} to {orders.to ?? 0} of{' '}
                    {orders.total} results
                    <div className="flex items-center gap-2">
                        <button
                            aria-label="Previous"
                            className="ka-btn"
                            disabled={page <= 1}
                            onClick={() => visit({ page: page - 1 })}
                        >
                            <ChevronLeft />
                        </button>
                        <span className="ka-icon primary">{page}</span>
                        <button
                            aria-label="Next"
                            className="ka-btn"
                            disabled={page >= orders.last_page}
                            onClick={() => visit({ page: page + 1 })}
                        >
                            <ChevronRight />
                        </button>
                        <select
                            aria-label="Page size"
                            className="ka-input"
                            value={size}
                            onChange={(e) => {
                                visit({ per_page: +e.target.value });
                            }}
                        >
                            {[5, 10, 20].map((n) => (
                                <option key={n}>{n}</option>
                            ))}
                        </select>
                        per page
                    </div>
                </div>
            </section>
        </>
    );
}
