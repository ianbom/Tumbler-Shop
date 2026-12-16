import { Link } from '@inertiajs/react';
import {
    ArrowUpDown,
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
    Download,
    ListFilter,
    Plus,
    SlidersHorizontal,
} from 'lucide-react';
import { useState } from 'react';
import { exportRows, useDemo } from '@/components/admin/demo';
import { Find, Item, Menu, Modal, Tabs } from '@/components/admin/shared';
import { orders } from '@/data/admin/orders';
import type { Order } from '@/data/admin/orders';
import { show } from '@/routes/admin/orders';
export default function Orders() {
    const [rows, set] = useDemo('orders', orders);
    const [query, search] = useState(''),
        [tab, select] = useState('All'),
        [filter, by] = useState('Any payment'),
        [window, period] = useState('Week');
    const [checked, check] = useState<string[]>([]),
        [adding, add] = useState(false);
    const [size, limit] = useState(10),
        [page, go] = useState(0);
    const [sorting, sort] = useState<{ key: keyof Order; dir: number }>({
        key: 'id',
        dir: 1,
    });
    const filtered = rows
        .filter(
            (r) =>
                (tab === 'All' ||
                    (tab === 'Completed'
                        ? r.status === 'Delivered'
                        : r.status === tab)) &&
                (filter === 'Any payment' || filter === r.payment) &&
                (r.product + r.id)
                    .toLowerCase()
                    .includes(query.replace('#', '').toLowerCase()),
        )
        .sort(
            (a, b) =>
                String(a[sorting.key]).localeCompare(
                    String(b[sorting.key]),
                    'en',
                    { numeric: true },
                ) * sorting.dir,
        );
    const offset =
        Math.min(page, Math.max(0, Math.ceil(filtered.length / size) - 1)) *
        size;
    const visible = filtered.slice(offset, offset + size);
    const columns = [
        'id',
        'product',
        'date',
        'price',
        'amount',
        'payment',
        'status',
    ] as const;
    function change(id: string, status: string) {
        set(rows.map((r) => (r.id === id ? { ...r, status } : r)));
    }

    return (
        <>
            <div className="ka-title">
                <h1 className="font-bold">Orders</h1>
                <div className="flex flex-wrap gap-2 max-lg:[&_.ka-btn]:px-2">
                    <select
                        aria-label="Period"
                        className="ka-input"
                        value={window}
                        onChange={(e) => period(e.target.value)}
                    >
                        {['Week', 'Month', 'Year'].map((t) => (
                            <option key={t}>{t}</option>
                        ))}
                    </select>
                    <Menu
                        label="Order filters"
                        trigger={<SlidersHorizontal />}
                        className="ka-btn"
                    >
                        {['Any payment', 'Paid', 'Unpaid'].map((t) => (
                            <button key={t} onClick={() => by(t)}>
                                {t}
                            </button>
                        ))}
                    </Menu>
                    <button
                        className="ka-btn"
                        onClick={() =>
                            exportRows('orders', [
                                [...columns],
                                ...filtered
                                    .filter(
                                        (r) =>
                                            !checked.length ||
                                            checked.includes(r.id),
                                    )
                                    .map((r) => columns.map((c) => r[c])),
                            ])
                        }
                    >
                        <Download />
                        <span className="sr-only lg:not-sr-only">
                            Download Report
                        </span>
                    </button>
                    <button
                        className="ka-btn primary"
                        onClick={() => add(true)}
                    >
                        <Plus />
                        Create Order
                    </button>
                </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    'Total orders',
                    'New orders',
                    'Completed orders',
                    'Canceled orders',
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
                        <span className="ka-between text-muted-foreground">
                            {t}
                            <ArrowUpRight size={16} />
                        </span>
                        <span className="ka-between mt-5">
                            <b className="text-3xl">
                                {(
                                    ([1240, 240, 960, 87][i] +
                                        (i < 2
                                            ? rows.length - orders.length
                                            : 0)) *
                                    ({ Week: 1, Month: 4, Year: 52 }[window] ??
                                        1)
                                ).toLocaleString('en-US')}
                            </b>
                            <span className="text-xs">
                                <span
                                    className={
                                        i === 3
                                            ? 'text-primary'
                                            : 'text-emerald-700'
                                    }
                                >
                                    {['↗ 11.4%', '↗ 8%', '↗ 36%', '↘ 5%'][i]}
                                </span>
                                <br />
                                From last {window.toLowerCase()}
                            </span>
                        </span>
                    </button>
                ))}
            </div>
            <section className="ka-card">
                <div className="ka-title p-6 pb-4">
                    <Tabs
                        items={['All', 'Completed', 'Pending', 'Cancelled']}
                        value={tab}
                        onChange={(v) => {
                            select(v);
                            go(0);
                        }}
                    />
                    <div className="flex min-w-0 gap-2">
                        <Find
                            value={query}
                            onChange={(v) => {
                                search(v);
                                go(0);
                            }}
                        />
                        <Menu
                            label="Sort"
                            className="ka-btn"
                            trigger={<SlidersHorizontal />}
                        >
                            {columns.map((key) => (
                                <button
                                    key={key}
                                    onClick={() => sort({ key, dir: 1 })}
                                >
                                    {key}
                                </button>
                            ))}
                        </Menu>
                        <Menu
                            label="Filter payments"
                            className="ka-btn"
                            trigger={<ListFilter />}
                        >
                            {['Any payment', 'Paid', 'Unpaid'].map((t) => (
                                <button key={t} onClick={() => by(t)}>
                                    {t}
                                </button>
                            ))}
                        </Menu>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="ka-table [&_td]:py-3">
                        <thead>
                            <tr>
                                <th>
                                    <input
                                        type="checkbox"
                                        aria-label="Select all"
                                        checked={
                                            !!visible.length &&
                                            visible.every((r) =>
                                                checked.includes(r.id),
                                            )
                                        }
                                        onChange={(e) =>
                                            check(
                                                e.target.checked
                                                    ? visible.map((r) => r.id)
                                                    : [],
                                            )
                                        }
                                    />
                                </th>
                                {columns.map((key) => (
                                    <th key={key}>
                                        <button
                                            className="flex items-center gap-1 capitalize"
                                            onClick={() =>
                                                sort({
                                                    key,
                                                    dir:
                                                        sorting.key === key
                                                            ? -sorting.dir
                                                            : 1,
                                                })
                                            }
                                        >
                                            {key === 'id' ? 'Order ID' : key}
                                            <ArrowUpDown size={13} />
                                        </button>
                                    </th>
                                ))}
                                <th />
                            </tr>
                        </thead>
                        <tbody>
                            {visible.map((r) => (
                                <tr key={r.id}>
                                    <td>
                                        <input
                                            aria-label={'Select ' + r.id}
                                            type="checkbox"
                                            checked={checked.includes(r.id)}
                                            onChange={(e) =>
                                                check(
                                                    e.target.checked
                                                        ? [...checked, r.id]
                                                        : checked.filter(
                                                              (x) => x !== r.id,
                                                          ),
                                                )
                                            }
                                        />
                                    </td>
                                    <td>
                                        <Link href={show(r.id)}>#{r.id}</Link>
                                    </td>
                                    <td>
                                        <Link
                                            className="flex items-center gap-3"
                                            href={show(r.id)}
                                        >
                                            <Item id={r.image} />
                                            {r.product}
                                        </Link>
                                    </td>
                                    <td>{r.date}</td>
                                    <td>${r.price.toFixed(2)}</td>
                                    <td>{r.amount}</td>
                                    <td
                                        className={
                                            r.payment === 'Paid'
                                                ? 'text-emerald-700'
                                                : 'text-amber-700'
                                        }
                                    >
                                        {r.payment}
                                    </td>
                                    <td>
                                        <span
                                            className={
                                                'rounded-full px-2 py-0.5 text-xs ' +
                                                (r.status === 'Delivered'
                                                    ? 'bg-emerald-50 text-emerald-700'
                                                    : r.status === 'Pending'
                                                      ? 'bg-yellow-100 text-amber-800'
                                                      : r.status === 'Shipped'
                                                        ? 'bg-blue-50 text-blue-700'
                                                        : 'bg-muted text-primary')
                                            }
                                        >
                                            {r.status}
                                        </span>
                                    </td>
                                    <td>
                                        <Menu>
                                            <Link href={show(r.id)}>
                                                View order
                                            </Link>
                                            <button
                                                onClick={() =>
                                                    change(r.id, 'Delivered')
                                                }
                                            >
                                                Mark completed
                                            </button>
                                            <button
                                                onClick={() =>
                                                    change(r.id, 'Cancelled')
                                                }
                                            >
                                                Cancel order
                                            </button>
                                        </Menu>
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
                    Showing {filtered.length ? offset + 1 : 0} to{' '}
                    {offset + visible.length} of {filtered.length} results
                    <div className="flex items-center gap-2">
                        <button
                            aria-label="Previous"
                            className="ka-btn"
                            disabled={!offset}
                            onClick={() => go(offset / size - 1)}
                        >
                            <ChevronLeft />
                        </button>
                        <span className="ka-icon primary">
                            {1 + offset / size}
                        </span>
                        <button
                            aria-label="Next"
                            className="ka-btn"
                            disabled={offset + size >= filtered.length}
                            onClick={() => go(offset / size + 1)}
                        >
                            <ChevronRight />
                        </button>
                        <select
                            aria-label="Page size"
                            className="ka-input"
                            value={size}
                            onChange={(e) => {
                                limit(+e.target.value);
                                go(0);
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
            {adding && (
                <Modal title="Create Order" close={() => add(false)}>
                    <form
                        className="grid gap-4"
                        onSubmit={(e) => {
                            e.preventDefault();
                            const d = new FormData(e.currentTarget);
                            set([
                                {
                                    ...orders[Number(d.get('item'))],
                                    id:
                                        'ORD' +
                                        String(rows.length + 1).padStart(
                                            4,
                                            '0',
                                        ),
                                    amount: Number(d.get('qty')),
                                    payment: 'Unpaid',
                                    status: 'Pending',
                                },
                                ...rows,
                            ]);
                            select('All');
                            by('Any payment');
                            search('');
                            sort({ key: 'id', dir: -1 });
                            go(0);
                            add(false);
                        }}
                    >
                        <select
                            name="item"
                            className="ka-input"
                            aria-label="Product"
                        >
                            {orders.map((o, i) => (
                                <option key={o.id} value={i}>
                                    {o.product}
                                </option>
                            ))}
                        </select>
                        <input
                            aria-label="Quantity"
                            className="ka-input"
                            type="number"
                            min="1"
                            max="999"
                            name="qty"
                            required
                            defaultValue={1}
                        />
                        <button className="ka-btn primary">Create Order</button>
                    </form>
                </Modal>
            )}
        </>
    );
}
