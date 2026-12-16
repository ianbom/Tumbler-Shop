import { Link } from '@inertiajs/react';
import {
    Banknote,
    CalendarDays,
    ChartColumn,
    ChevronDown,
    ChevronRight,
    Download,
    ShoppingCart,
    Tag,
    TrendingUp,
    Users,
    DollarSign,
    Crown,
} from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { exportRows, useDemo } from '@/components/admin/demo';
import { Avatar, Item, Menu, Modal, Stars } from '@/components/admin/shared';
import {
    best,
    comments,
    countries,
    days,
    metrics,
    months,
    reviewers,
    stores,
} from '@/data/admin/dashboard';
import admin from '@/routes/admin';
const red = '#b91c3c';
const grid = 'grid grid-cols-1 gap-4 lg:grid-cols-3';
function Widget({
    title,
    children,
    actions,
}: {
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
                    <Menu label={title + ' options'}>
                        <button onClick={() => open(true)}>View details</button>
                        <Link href={admin.analytics.index()}>
                            View analytics
                        </Link>
                    </Menu>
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
    labels,
    values,
    small = false,
}: {
    labels: string[];
    values: number[];
    small?: boolean;
}) {
    const name = small ? 'mini' : 'report';

    return (
        <ResponsiveContainer width="100%" height={small ? 128 : 250}>
            <AreaChart
                data={labels.map((label, i) => ({ label, sales: values[i] }))}
            >
                <defs>
                    <linearGradient id={name} x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor={red} stopOpacity={0.25} />
                        <stop offset="100%" stopColor={red} stopOpacity={0} />
                    </linearGradient>
                </defs>
                {!small && (
                    <CartesianGrid
                        vertical={false}
                        strokeDasharray="4 4"
                        stroke="#eee"
                    />
                )}
                <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    fontSize={12}
                />
                {!small && (
                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        fontSize={12}
                        tickFormatter={(n) => (n ? n + 'h' : '0')}
                    />
                )}
                <Tooltip />
                <Area
                    type="monotone"
                    dataKey="sales"
                    stroke={red}
                    strokeWidth={2.5}
                    fill={'url(#' + name + ')'}
                    isAnimationActive={false}
                />
            </AreaChart>
        </ResponsiveContainer>
    );
}
function day(d: Date) {
    return [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, '0'),
        String(d.getDate()).padStart(2, '0'),
    ].join('-');
}
function date(v: string) {
    return new Date(v + 'T12:00:00').toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}
export default function Dashboard() {
    const now = new Date(),
        start = new Date(now);
    start.setDate(now.getDate() - 27);
    const [range, setRange] = useDemo('dates', [day(start), day(now)]);
    const [dialog, open] = useState(''),
        [period, set] = useState('Monthly');
    const series =
        period === 'Monthly'
            ? [2, 4, 3, 6, 5, 7, 4]
            : period === 'Weekly'
              ? [1, 5, 3, 4, 7, 2, 3]
              : [5, 7, 2, 4, 6, 3, 8];
    const span =
        Math.round((Date.parse(range[1]) - Date.parse(range[0])) / 86400000) +
        1;
    const totals = metrics.map(([label, value, delta]) => [
        label,
        span === 28
            ? value
            : (value.startsWith('$') ? '$' : '') +
              Math.round(
                  (+value.replace(/[$,]/g, '') * span) / 28,
              ).toLocaleString('en-US'),
        delta,
    ]);
    const countriesList = (n: number) =>
        countries.slice(0, n).map(([code, name, growth, sales]) => (
            <div className="flex flex-wrap items-center gap-3" key={code}>
                <img
                    className="size-10 shrink-0 rounded-full object-cover"
                    src={'/img/admin/' + code + '.png'}
                    alt=""
                />
                <div className="min-w-0 flex-1">
                    <p className="font-medium">{name}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                        <span
                            className={
                                +growth > 0
                                    ? 'text-emerald-700'
                                    : 'text-primary'
                            }
                        >
                            {+growth > 0 ? '+' : ''}
                            {growth}%
                        </span>{' '}
                        from last month
                    </p>
                </div>
                <span className="font-medium">+${sales}.00</span>
            </div>
        ));
    const reviews = (n: number) =>
        reviewers.slice(0, n).map((name, i) => (
            <div
                className="flex gap-4 border-b px-2 py-4 last:border-none"
                key={i}
            >
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-amber-400 font-bold text-white">
                    {name[0]}
                </span>
                <div className="min-w-0 grow">
                    <div className="ka-between">
                        <strong>{name}</strong>
                        <span className="flex gap-2 text-muted-foreground">
                            <span className="text-amber-400">
                                <Stars rating={i % 2 ? 4 : 5} />
                            </span>
                            ({i % 2 ? 4 : 5})
                        </span>
                    </div>
                    <p className="mt-1 leading-6 text-muted-foreground">
                        {comments[i % 3 === 0 && i ? 1 : i % 3]}
                    </p>
                </div>
            </div>
        ));

    return (
        <>
            <div className="ka-title min-h-14">
                <div>
                    <h1>Welcome Toby</h1>
                    <p className="mt-1 text-muted-foreground">
                        {now.toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric',
                        })}{' '}
                        — Here's what's happening at Kenkay today.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        className="ka-btn"
                        onClick={() => open('Date range')}
                    >
                        <CalendarDays />
                        <span className="sr-only sm:not-sr-only">
                            {date(range[0])} - {date(range[1])}
                        </span>
                    </button>
                    <button
                        className="ka-btn"
                        onClick={() =>
                            exportRows('sales', [
                                ['Metric', 'Total', 'Change'],
                                ...totals,
                            ])
                        }
                    >
                        <Download />
                        Export
                    </button>
                </div>
            </div>
            <div className="ka-card grid divide-y lg:grid-cols-4 lg:divide-x lg:divide-y-0">
                {totals.map(([label, value, growth], i) => {
                    const Icon = [ChartColumn, Tag, Banknote, Banknote][i];

                    return (
                        <div key={label} className="space-y-3 px-6 py-5">
                            <div className="flex items-center gap-2 font-medium">
                                <Icon
                                    size={16}
                                    className="text-muted-foreground"
                                />
                                {label}
                            </div>
                            <div className="flex flex-wrap items-baseline gap-x-1 gap-y-1 xl:flex-nowrap">
                                <strong className="text-3xl font-bold tracking-tight tabular-nums">
                                    {value}
                                </strong>
                                <span
                                    className={
                                        (i === 3
                                            ? 'text-primary'
                                            : 'text-emerald-700') +
                                        ' whitespace-nowrap'
                                    }
                                >
                                    {i === 3 ? '↘' : '↗'} {growth}
                                </span>
                                <span className="text-muted-foreground">
                                    vs last month
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
            <div className={grid}>
                <Widget title="Performance Goal">
                    <div className="relative mx-auto grid h-[250px] max-w-[250px] place-items-center">
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={[
                                        {
                                            name: 'Visitors',
                                            value: 1125,
                                            fill: red,
                                        },
                                        {
                                            name: 'Remaining',
                                            value: 375,
                                            fill: '#fff1f4',
                                        },
                                    ]}
                                    dataKey="value"
                                    innerRadius="80%"
                                    outerRadius="98%"
                                    startAngle={90}
                                    endAngle={-270}
                                    cornerRadius={14}
                                    isAnimationActive={false}
                                />
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="pointer-events-none absolute text-center">
                            <strong className="block text-3xl">1,125</strong>
                            Visitors
                        </div>
                    </div>
                    <div className="space-y-1 text-center">
                        <span className="text-muted-foreground">Sales</span>
                        <p className="text-2xl font-bold">$5.65K</p>
                        <Link
                            className="ka-btn primary mt-4 w-full"
                            href={admin.analytics.index()}
                        >
                            View Reports
                        </Link>
                    </div>
                </Widget>
                <Widget title="Monthly Earning">
                    <div className="mb-5 flex items-center gap-3">
                        <strong className="text-2xl">32.46K</strong>
                        <span className="rounded-full bg-emerald-50 px-2 text-emerald-700">
                            +12.4%
                        </span>
                    </div>
                    <ResponsiveContainer width="100%" height={320}>
                        <BarChart
                            data={[186, 305, 237, 73, 209, 214, 150].map(
                                (value, i) => ({ value, month: months[i] }),
                            )}
                        >
                            <CartesianGrid
                                horizontal={false}
                                stroke="#f3e8eb"
                            />
                            <XAxis dataKey="month" hide />
                            <Tooltip />
                            <Bar
                                isAnimationActive={false}
                                dataKey="value"
                                radius={24}
                                fill={red}
                                background={{ fill: '#fff1f4', radius: 24 }}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </Widget>
                <section className="ka-card p-6">
                    <div className="ka-between">
                        <h2>Sales by Countries</h2>
                        <button
                            className="ka-btn"
                            onClick={() => open('Sales by Countries')}
                        >
                            View All
                            <ChevronRight />
                        </button>
                    </div>
                    <p className="text-muted-foreground">Last {span} days</p>
                    <div className="mt-5 grid gap-6">{countriesList(6)}</div>
                </section>
            </div>
            <div className={grid}>
                <div className="min-w-0 lg:col-span-2">
                    <Widget
                        title="Sales Report"
                        actions={
                            <Menu
                                label="Report period"
                                className="ka-btn"
                                trigger={
                                    <>
                                        <CalendarDays />
                                        {period}
                                        <ChevronDown />
                                    </>
                                }
                            >
                                {['Weekly', 'Monthly', 'Yearly'].map((p) => (
                                    <button key={p} onClick={() => set(p)}>
                                        {p}
                                    </button>
                                ))}
                            </Menu>
                        }
                    >
                        <div className="mb-4 flex items-center gap-3">
                            <strong className="text-2xl">$84,994.80</strong>
                            <span className="text-emerald-700">↗ 16%</span>from
                            last period
                        </div>
                        <AreaGraph labels={days} values={series} />
                    </Widget>
                </div>
                <Widget title="Store Overview">
                    {['Store Sales', 'Visits', 'Avg Earnings', 'Refunds'].map(
                        (s, i) => {
                            const Icon = [
                                ShoppingCart,
                                Users,
                                DollarSign,
                                Banknote,
                            ][i];

                            return (
                                <Link
                                    href={admin.analytics.index()}
                                    key={s}
                                    className="mb-6 flex items-center gap-4"
                                >
                                    <span
                                        className={
                                            'grid size-10 place-items-center rounded-lg ' +
                                            [
                                                'bg-orange-50 text-orange-600',
                                                'bg-orange-50 text-orange-600',
                                                'bg-emerald-50 text-emerald-700',
                                                'bg-rose-50 text-primary',
                                            ][i]
                                        }
                                    >
                                        <Icon size={20} />
                                    </span>
                                    <div className="flex-1">
                                        <strong>
                                            {
                                                [
                                                    '$89,585',
                                                    '$42,455',
                                                    '$38,625',
                                                    '$1,245',
                                                ][i]
                                            }
                                        </strong>
                                        <p className="text-muted-foreground">
                                            {s}
                                        </p>
                                    </div>
                                    <ChevronRight size={16} />
                                </Link>
                            );
                        },
                    )}
                </Widget>
            </div>
            <div className={grid}>
                <Widget title="Weekly Stats">
                    <ResponsiveContainer width="100%" height={256}>
                        <BarChart
                            data={days.map((label, i) => ({
                                label,
                                sales: series[i],
                            }))}
                        >
                            <Bar
                                dataKey="sales"
                                fill={red}
                                radius={12}
                                isAnimationActive={false}
                            />
                            <Tooltip />
                        </BarChart>
                    </ResponsiveContainer>
                    {[ShoppingCart, TrendingUp].map((Icon, i) => (
                        <div className="mt-5 flex items-center gap-4" key={i}>
                            <Icon className="size-10 rounded-lg bg-accent p-2 text-primary" />
                            <div className="grow">
                                {i ? 'Total Revenue' : 'Total Sales'}
                                <p className="text-muted-foreground">
                                    {i ? 'Revenue target' : '2,458 Today'}
                                </p>
                            </div>
                            <strong className="text-lg">
                                {i ? '$4,958' : '$5,258'}
                            </strong>
                        </div>
                    ))}
                </Widget>
                <Widget title="Sales History">
                    <AreaGraph
                        small
                        labels={months}
                        values={[4, 8, 6, 10, 5, 7, 12, 14, 10, 12, 9, 13]}
                    />
                    {[
                        'Timothy Boyd',
                        'Adrian Monino',
                        'Socrates Ituray',
                        'Althea Cabardo',
                    ].map((t, i) => (
                        <div key={t} className="mt-4 flex items-center gap-4">
                            <Avatar size={40} id={i} />
                            <div className="flex-1">
                                {t}
                                <p className="text-muted-foreground">
                                    {[14, 23, 24, 1][i]} Dec, 2023
                                </p>
                            </div>
                            <strong>${[750, 820, 180, 190][i]}.00</strong>
                        </div>
                    ))}
                </Widget>
                <Widget title="Best Selling">
                    {best.map((t, i) => (
                        <div
                            key={t}
                            className="mt-4 flex flex-wrap items-center gap-3"
                        >
                            <Item id={[1, 4, 6, 2, 8, 10][i]} size={48} />
                            <div className="flex-1">
                                {t}
                                <p className="text-muted-foreground">
                                    RWL-H-00{i + 1}
                                </p>
                            </div>
                            <div className="text-right">
                                <span className="text-amber-400">
                                    <Stars />
                                </span>
                                <p className="text-muted-foreground">
                                    {[380, 750, 420, 543, 467, 350][i]} Reviews
                                </p>
                            </div>
                        </div>
                    ))}
                </Widget>
            </div>
            <div className={grid}>
                <section className="ka-card p-6">
                    <div className="ka-between mb-5">
                        <h2>Recent Reviews</h2>
                        <button
                            className="ka-icon w-auto"
                            onClick={() => open('Recent Reviews')}
                        >
                            View All
                        </button>
                    </div>
                    {reviews(4)}
                </section>
                <section className="ka-card overflow-hidden lg:col-span-2">
                    <div className="p-6">
                        <h2>Top Selling Stores</h2>
                        <p className="text-muted-foreground">
                            Performance ranking based on sales, revenue, and
                            growth metrics
                        </p>
                    </div>
                    <div className="overflow-auto">
                        <table className="ka-table">
                            <thead>
                                <tr>
                                    {[
                                        'Rank',
                                        'Store',
                                        'Score',
                                        'Revenue',
                                        'Sales',
                                        'Orders',
                                        'Growth',
                                    ].map((t) => (
                                        <th key={t}>{t}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {stores.map((s, i) => (
                                    <tr key={s}>
                                        <td>
                                            {i < 3 ? (
                                                <Crown
                                                    size={18}
                                                    className="text-amber-500"
                                                />
                                            ) : (
                                                '#' + (i + 1)
                                            )}
                                        </td>
                                        <td className="flex items-center gap-2">
                                            <Item id={i} size={32} />
                                            {s}
                                        </td>
                                        <td>
                                            <div
                                                className="h-3 w-12 rounded-full bg-primary"
                                                style={{
                                                    opacity: 1 - i * 0.12,
                                                }}
                                            />
                                        </td>
                                        <td>
                                            {
                                                [
                                                    '$2,340,000',
                                                    '$1,890,000',
                                                    '$1,560,000',
                                                    '$1,340,000',
                                                    '$1,120,000',
                                                ][i]
                                            }
                                        </td>
                                        <td>
                                            {[
                                                156789, 134567, 98765, 87654,
                                                76543,
                                            ][i].toLocaleString('en-US')}
                                        </td>
                                        <td>{[1234, 987, 756, 654, 543][i]}</td>
                                        <td
                                            className={
                                                i === 2
                                                    ? 'text-primary'
                                                    : 'text-emerald-700'
                                            }
                                        >
                                            {
                                                [
                                                    '+12.5',
                                                    '+8.3',
                                                    '-2.1',
                                                    '+15.7',
                                                    '+6.9',
                                                ][i]
                                            }
                                            %
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
            {dialog && (
                <Modal title={dialog} close={() => open('')}>
                    {dialog === 'Recent Reviews' ? (
                        reviews(5)
                    ) : dialog === 'Sales by Countries' ? (
                        countriesList(8)
                    ) : (
                        <form
                            className="grid gap-4"
                            onSubmit={(e) => {
                                e.preventDefault();
                                const d = new FormData(e.currentTarget);
                                const dates = [
                                    String(d.get('From')),
                                    String(d.get('To')),
                                ];

                                if (dates[0] > dates[1]) {
                                    return;
                                }

                                setRange(dates);
                                open('');
                            }}
                        >
                            {['From', 'To'].map((k, i) => (
                                <label className="grid gap-2" key={k}>
                                    {k}
                                    <input
                                        required
                                        name={k}
                                        type="date"
                                        max={day(now)}
                                        defaultValue={range[i]}
                                        className="ka-input"
                                        onChange={(e) => {
                                            if (!i) {
                                                (
                                                    e.target.form!.elements.namedItem(
                                                        'To',
                                                    ) as HTMLInputElement
                                                ).min = e.target.value;
                                            }
                                        }}
                                    />
                                </label>
                            ))}
                            <button className="ka-btn primary">Apply</button>
                        </form>
                    )}
                </Modal>
            )}
        </>
    );
}
