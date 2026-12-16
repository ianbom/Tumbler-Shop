import { Head, Link, useForm } from '@inertiajs/react';
import {
    Banknote,
    CalendarDays,
    ChartColumn,
    ShoppingCart,
    Tag,
} from 'lucide-react';
import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import {
    Area,
    AreaChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { OrderBadge } from '@/components/admin/order-badge';
import { Menu, Modal, title } from '@/components/admin/shared';
import admin from '@/routes/admin';

const money = (value: number) => 'Rp' + value.toLocaleString('id-ID');
type Item = { id: number; name: string; variant: string; image: string | null };
type DashboardProps = {
    today: string;
    range: [string | null, string];
    totalOrders: number;
    revenue: number;
    average: number;
    sold: number;
    series: { date: string; orders: number; revenue: number }[];
    statuses: Record<string, number>;
    recent: {
        id: number;
        number: string;
        customer: string;
        date: string;
        status: string;
    }[];
    best: (Item & { units: number; revenue: number })[];
    lowStock: (Item & { stock: number; productId: number })[];
};
const statusColors: Record<string, string> = {
    paid: 'bg-sky-500',
    processing: 'bg-blue-500',
    shipped: 'bg-violet-500',
    delivered: 'bg-teal-500',
    completed: 'bg-emerald-500',
    cancelled: 'bg-red-400',
};
function Product({ item }: { item: Item }) {
    return (
        <div className="flex items-center gap-3">
            {item.image && (
                <img
                    alt=""
                    className="size-11 rounded-lg object-cover"
                    src={item.image}
                />
            )}
            <div className="min-w-0 font-medium break-words">
                {item.name}
                {item.variant && (
                    <div className="text-sm font-normal text-muted-foreground">
                        {item.variant}
                    </div>
                )}
            </div>
        </div>
    );
}
const salesBlue = 'hsl(217 91% 60%)';
const grid = 'grid grid-cols-1 gap-4 lg:grid-cols-3';
function Widget({
    title,
    children,
    actions,
    showMenu = true,
}: {
    showMenu?: boolean;
    title: string;
    children: ReactNode;
    actions?: ReactNode;
}) {
    const [expanded, open] = useState(false);

    return (
        <section className="ka-card p-6">
            <div className="ka-between mb-6 min-h-9">
                <h2>{title}</h2>
                <div className="flex items-center gap-2">
                    {actions}
                    {showMenu && (
                        <Menu label={title + ' options'}>
                            <button onClick={() => open(true)}>
                                View details
                            </button>
                            <Link href={admin.orders.index()}>View orders</Link>
                        </Menu>
                    )}
                </div>
            </div>
            {children}
            {expanded && (
                <Modal title={title} close={() => open(false)}>
                    {children}
                </Modal>
            )}
        </section>
    );
}

function AreaGraph({
    series,
    metric,
}: {
    series: DashboardProps['series'];
    metric: 'orders' | 'revenue';
}) {
    const name = useId();
    const currency = metric === 'revenue';

    return (
        <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={series} margin={{ top: 10, right: 12 }}>
                <defs>
                    <linearGradient id={name} x1="0" x2="0" y1="0" y2="1">
                        <stop
                            offset="0%"
                            stopColor={salesBlue}
                            stopOpacity={0.3}
                        />
                        <stop
                            offset="100%"
                            stopColor={salesBlue}
                            stopOpacity={0.05}
                        />
                    </linearGradient>
                </defs>

                <XAxis
                    dataKey="date"
                    tickFormatter={(v) => date(v).slice(0, -5)}
                    axisLine={false}
                    tickLine={false}
                    fontSize={12}
                    minTickGap={24}
                />
                <YAxis
                    width={currency ? 72 : 32}
                    domain={[0, 'auto']}
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    fontSize={12}
                    tickFormatter={(n) => (currency ? money(n) : String(n))}
                />
                <Tooltip
                    labelFormatter={(v) => date(String(v))}
                    formatter={(v) => (currency ? money(Number(v)) : String(v))}
                />
                <Area
                    type="monotone"
                    dataKey={metric}
                    name={currency ? 'Revenue' : 'Orders'}
                    stroke={salesBlue}
                    strokeWidth={2.5}
                    dot={series.length === 1}
                    fill={'url(#' + name + ')'}
                    isAnimationActive={false}
                />
            </AreaChart>
        </ResponsiveContainer>
    );
}
function date(v: string) {
    return new Date(v + 'T12:00:00').toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}
export default function Dashboard({
    today,
    range,
    totalOrders,
    revenue,
    average,
    sold,
    series,
    statuses,
    recent,
    lowStock,
    best,
}: DashboardProps) {
    const [dialog, open] = useState('');
    const [metric, setMetric] = useState<'orders' | 'revenue'>('revenue');
    const form = useForm({ date_from: range[0] ?? '', date_to: range[1] });
    const totals = [
        { label: 'Total Revenue', value: money(revenue), icon: ChartColumn },
        { label: 'Total Orders', value: totalOrders, icon: ShoppingCart },
        { label: 'Average Order Value', value: money(average), icon: Banknote },
        { label: 'Products Sold', value: sold, icon: Tag },
    ];

    return (
        <>
            <Head title="Dashboard" />
            <div className="ka-title min-h-14">
                <div>
                    <h1>Dashboard</h1>
                    <p className="mt-1 text-muted-foreground">
                        {new Date(today + 'T12:00:00').toLocaleDateString(
                            'en-US',
                            {
                                weekday: 'long',
                                month: 'long',
                                day: 'numeric',
                            },
                        )}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        className="ka-btn"
                        onClick={() => {
                            form.clearErrors();
                            form.setData({
                                date_from: range[0] ?? '',
                                date_to: range[1],
                            });
                            open('Date range');
                        }}
                    >
                        <CalendarDays />
                        <span className="sr-only font-normal sm:not-sr-only">
                            {range[0]
                                ? date(range[0]) + ' - ' + date(range[1])
                                : 'All Time'}
                        </span>
                    </button>
                </div>
            </div>
            <div className="ka-card grid divide-y sm:grid-cols-2 xl:grid-cols-4 xl:divide-x xl:divide-y-0">
                {totals.map(({ label, value, icon: Icon }) => (
                    <div key={label} className="space-y-3 px-6 py-5">
                        <div className="flex items-center gap-2 font-medium">
                            <Icon size={16} className="text-muted-foreground" />
                            {label}
                        </div>
                        <strong className="block text-2xl font-bold tracking-tight tabular-nums 2xl:text-3xl">
                            {value}
                        </strong>
                    </div>
                ))}
            </div>
            <div className={grid}>
                <div className="grid min-w-0 lg:col-span-2">
                    <Widget
                        title="Sales Report"
                        actions={
                            <select
                                aria-label="Sales metric"
                                className="ka-btn"
                                value={metric}
                                onChange={(e) =>
                                    setMetric(
                                        e.target.value === 'orders'
                                            ? 'orders'
                                            : 'revenue',
                                    )
                                }
                            >
                                <option value="revenue">Revenue</option>
                                <option value="orders">Orders</option>
                            </select>
                        }
                    >
                        {series.length ? (
                            <AreaGraph series={series} metric={metric} />
                        ) : (
                            <p>No orders in this period.</p>
                        )}
                        <p className="mt-3 text-sm text-muted-foreground">
                            Orders use the creation date. Revenue, average value
                            and units sold use the payment date (UTC).
                        </p>
                    </Widget>
                </div>
                <Widget title="Order Status">
                    <div className="space-y-4">
                        {Object.entries(statusColors).map(([status, color]) => {
                            const count = statuses[status] ?? 0;

                            return (
                                <div key={status}>
                                    <div className="ka-between mb-2 text-sm">
                                        {status === 'processing'
                                            ? 'Process'
                                            : title(status)}
                                        <strong>{count}</strong>
                                    </div>
                                    <div className="h-1.5 rounded-full bg-muted">
                                        <div
                                            className={
                                                'h-full rounded-full ' + color
                                            }
                                            style={{
                                                width:
                                                    (100 * count) /
                                                        (totalOrders || 1) +
                                                    '%',
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </Widget>
                <div className="grid min-w-0 lg:col-span-2">
                    <Widget title="Recent Orders" showMenu={false}>
                        {totalOrders ? (
                            <div className="overflow-x-auto">
                                <table className="ka-table [&_td]:py-3">
                                    <thead>
                                        <tr>
                                            {[
                                                'Order ID',
                                                'Customer',
                                                'Date',
                                                'Status',
                                            ].map((h) => (
                                                <th key={h}>{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recent.map((o) => (
                                            <tr key={o.id}>
                                                <td className="font-medium">
                                                    <Link
                                                        className="hover:underline"
                                                        href={admin.orders.show(
                                                            o.id,
                                                        )}
                                                    >
                                                        {o.number}
                                                    </Link>
                                                </td>
                                                <td>{o.customer}</td>
                                                <td>{date(o.date)}</td>
                                                <td>
                                                    <OrderBadge
                                                        status={o.status}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p>No orders in this period.</p>
                        )}
                    </Widget>
                </div>
                <Widget title="Low Stock" showMenu={false}>
                    <div className="space-y-5">
                        {!lowStock.length && <p>No low stock variants.</p>}
                        {lowStock.map((p) => (
                            <div key={p.id} className="ka-between">
                                <Link
                                    href={
                                        admin.products.show.url(p.productId) +
                                        '#variant-' +
                                        p.id
                                    }
                                    className="min-w-0 hover:underline"
                                >
                                    <Product item={p} />
                                </Link>
                                <span
                                    className={
                                        p.stock
                                            ? 'text-amber-700'
                                            : 'text-red-600'
                                    }
                                >
                                    {p.stock
                                        ? p.stock + ' left'
                                        : 'Out of stock'}
                                </span>
                            </div>
                        ))}
                    </div>
                </Widget>
            </div>
            <Widget title="Best Selling Products" showMenu={false}>
                {best.length ? (
                    <div className="overflow-x-auto">
                        <table className="ka-table [&_td]:py-3">
                            <thead>
                                <tr>
                                    <th>Product / Variant</th>
                                    <th>Units Sold</th>
                                    <th>Revenue</th>
                                </tr>
                            </thead>
                            <tbody>
                                {best.map((p) => (
                                    <tr key={p.id}>
                                        <td>
                                            <Product item={p} />
                                        </td>
                                        <td>{p.units}</td>
                                        <td>{money(p.revenue)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p>No paid orders in this period.</p>
                )}
            </Widget>
            {dialog && (
                <Modal title={dialog} close={() => open('')}>
                    <form
                        className="grid gap-4"
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.get(admin.dashboard.url(), {
                                preserveScroll: true,
                                preserveState: true,
                                onSuccess: () => open(''),
                            });
                        }}
                    >
                        {(['date_from', 'date_to'] as const).map((key, i) => (
                            <label className="grid gap-2" key={key}>
                                {i ? 'To' : 'From'}
                                <input
                                    required
                                    type="date"
                                    name={key}
                                    className="ka-input"
                                    max={today}
                                    min={i ? form.data.date_from : undefined}
                                    value={form.data[key]}
                                    onChange={(e) =>
                                        form.setData(key, e.target.value)
                                    }
                                />
                                {form.errors[key] && (
                                    <span
                                        role="alert"
                                        className="text-destructive"
                                    >
                                        {form.errors[key]}
                                    </span>
                                )}
                            </label>
                        ))}
                        <div className="flex justify-end gap-2">
                            <Link
                                href={admin.dashboard()}
                                className="ka-btn"
                                preserveScroll
                                onSuccess={() => open('')}
                            >
                                All Time
                            </Link>
                            <button
                                disabled={form.processing}
                                className="ka-btn primary"
                            >
                                Apply
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </>
    );
}
