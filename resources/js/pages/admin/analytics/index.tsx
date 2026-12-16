import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowDownRight,
    ArrowUpRight,
    ArrowUpDown,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Download,
    Expand,
    Filter,
    Layers3,
    ShoppingBag,
    Wallet,
    ReceiptText,
    X,
    SlidersHorizontal,
    Search,
    ChartNoAxesColumn,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    ComposedChart,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Scatter,
    ScatterChart,
    Tooltip,
    XAxis,
    YAxis,
    ZAxis,
} from 'recharts';
import { toast } from 'sonner';
import { Modal, Field } from '@/components/admin/shared';
import { index, costs } from '@/routes/admin/analytics';
import { detail } from '@/routes/admin/customers';

const SalesMap = lazy(() => import('./sales-map'));
export type Row = Record<string, string | number | null>;
type Panel = { title: string; type: string; rows: Row[]; note: string };
type Filters = Record<string, string>;
type Props = {
    panels: Panel[];
    tabs: string[];
    filters: Filters;
    today: string;
    options: Record<string, string[]>;
    choices: {
        id: number;
        sku: string;
        product: string;
        image: string | null;
    }[];
};
export type Visit = (data: Filters) => void;
const palette = [
    '#376cf6',
    '#7962dc',
    '#12a895',
    '#ed9955',
    '#ef6580',
    '#55adce',
    '#91b358',
    '#8295af',
];
const periods = [
    'Today',
    'Yesterday',
    'Last 7 days',
    'Last 30 days',
    'Last 90 days',
    'This month',
    'Last month',
    'This year',
    'All time',
    'Custom',
];
const currency = [
    'sales',
    'revenue',
    'avg_order',
    'avg_price',
    'shipping',
    'avg_shipping',
    'value_idr',
    'amount',
    'cost',
    'spend',
    'profit',
    'cac',
    'price',
    'gross',
    'discount',
    'avg_discount',
    'original_value',
    'net',
    'fees',
    'insurance',
];
const percent = [
    'share',
    'growth',
    'shipping_ratio',
    'delivery_rate',
    'roi',
    'repeat',
    'cumulative',
];
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
});
const money = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
const label = (k: string) =>
    ({
        cac: 'CAC',
        roas: 'ROAS',
        roi: 'ROI',
        p90: 'P90',
        variant: 'SKU',
        avg_order: 'Avg. order',
        avg_price: 'Avg. price',
        _id: 'ID',
    })[k] ??
    k
        .trim()
        .replaceAll('_', ' ')
        .replace(/^./, (c) => c.toUpperCase());
export function format(key: string, value: Row[string]) {
    if (value == null) {
        return '—';
    }

    if (typeof value === 'string') {
        return value;
    }

    if (currency.includes(key)) {
        return 'Rp' + money.format(value);
    }

    return (
        number.format(value) +
        (percent.includes(key) ? '%' : key === 'roas' ? '×' : '')
    );
}
function keys(rows: Row[]) {
    return Object.keys(rows[0] ?? {}).filter((k) => !k.startsWith('_'));
}
const inputs = 'ka-input max-w-full text-sm';
const card = 'ka-card border border-zinc-100 p-4 sm:p-5';
function FiltersModal({
    props,
    visit,
    close,
}: {
    props: Props;
    visit: Visit;
    close: () => void;
}) {
    const { filters, options, today, choices } = props;
    const [data, set] = useState({ ...filters });
    const [query, search] = useState('');
    const [picking, pick] = useState(false);
    const products = Array.from(new Set(options.product));
    const image = (name: string) =>
        choices.find((c) => c.product === name && c.image)?.image;
    const setField = (field: string, value: string) =>
        set((prev) => ({ ...prev, [field]: value }));

    return (
        <Modal title="Report filters" close={close}>
            <form
                className="grid min-w-0 gap-4"
                onSubmit={(e) => {
                    e.preventDefault();
                    visit(data);
                    close();
                }}
            >
                <div className="grid grid-cols-2 gap-3">
                    {['from', 'to'].map((field) => (
                        <Field key={field} label={label(field)}>
                            <input
                                required
                                type="date"
                                className={inputs}
                                max={today}
                                min={field === 'to' ? data.from : '2000-01-01'}
                                value={data[field]}
                                onChange={(e) =>
                                    set({
                                        ...data,
                                        [field]: e.target.value,
                                        period: 'Custom',
                                    })
                                }
                            />
                        </Field>
                    ))}
                </div>
                <div className="grid gap-2">
                    <span className="font-medium">Product</span>
                    <button
                        type="button"
                        className="flex items-center gap-3 rounded-xl border p-2 text-left"
                        onClick={() => pick(!picking)}
                        aria-expanded={picking}
                    >
                        {image(data.product) && (
                            <img
                                className="size-9 rounded-lg object-cover"
                                src={image(data.product) ?? ''}
                                alt=""
                            />
                        )}
                        {data.product || 'All products'}
                        <Search className="ml-auto" size={16} />
                    </button>
                    {picking && (
                        <div className="grid gap-1">
                            <input
                                aria-label="Search products"
                                className={inputs}
                                placeholder="Product name"
                                value={query}
                                onChange={(e) => search(e.target.value)}
                            />
                            <div className="max-h-44 overflow-auto">
                                {['', ...products]
                                    .filter(
                                        (p) =>
                                            !p ||
                                            p
                                                .toLowerCase()
                                                .includes(query.toLowerCase()),
                                    )
                                    .map((p) => (
                                        <button
                                            key={p}
                                            type="button"
                                            onClick={() => {
                                                set({
                                                    ...data,
                                                    product: p,
                                                    variant: '',
                                                });
                                                pick(false);
                                            }}
                                            className="flex w-full items-center gap-3 rounded-lg p-2 hover:bg-muted"
                                        >
                                            {image(p) && (
                                                <img
                                                    className="size-9 rounded-lg object-cover"
                                                    src={image(p) ?? ''}
                                                    alt=""
                                                />
                                            )}
                                            {p || 'All products'}
                                        </button>
                                    ))}
                            </div>
                        </div>
                    )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                    {Object.entries(options)
                        .filter(([k]) => k !== 'product')
                        .map(([k, list]) => (
                            <Field key={k} label={label(k)}>
                                <select
                                    className={inputs}
                                    value={data[k] ?? ''}
                                    onChange={(e) =>
                                        setField(k, e.target.value)
                                    }
                                >
                                    <option value="">All</option>
                                    {list.map((v) => (
                                        <option key={v}>{v}</option>
                                    ))}
                                </select>
                            </Field>
                        ))}
                </div>
                <div className="ka-between">
                    <button
                        className="ka-btn"
                        type="button"
                        onClick={() =>
                            set(
                                Object.fromEntries(
                                    Object.entries(data).map(([k, v]) => [
                                        k,
                                        k in options ? '' : v,
                                    ]),
                                ),
                            )
                        }
                    >
                        Clear filters
                    </button>
                    <button className="ka-btn primary">Apply filters</button>
                </div>
            </form>
        </Modal>
    );
}
function Costs({ props, close }: { props: Props; close: () => void }) {
    const form = useForm({
        type: 'sku',
        sku: '',
        campaign: '',
        amount: '',
        day: props.today,
    });
    const { data, setData, errors } = form;

    return (
        <Modal title="Record costs" close={close}>
            <form
                className="grid min-w-0 gap-4"
                onSubmit={(e) => {
                    e.preventDefault();
                    form.post(costs.url(), {
                        preserveScroll: true,
                        onSuccess: () => {
                            toast.success('Cost saved');
                            close();
                        },
                    });
                }}
            >
                <Field label="Cost type">
                    <select
                        className={inputs}
                        value={data.type}
                        onChange={(e) => {
                            form.clearErrors();
                            setData('type', e.target.value);
                        }}
                    >
                        <option value="sku">Unit cost per SKU</option>
                        <option value="ad">Daily advertising spend</option>
                    </select>
                </Field>
                {data.type === 'sku' ? (
                    <Field label="SKU" error={errors.sku}>
                        <select
                            className={inputs}
                            required
                            value={data.sku}
                            onChange={(e) => setData('sku', e.target.value)}
                        >
                            <option value="">Select variant</option>
                            {props.choices.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.sku} · {c.product}
                                </option>
                            ))}
                        </select>
                    </Field>
                ) : (
                    <>
                        <Field
                            label="Campaign (utm_campaign)"
                            error={errors.campaign}
                        >
                            <input
                                className={inputs}
                                required
                                maxLength={100}
                                value={data.campaign}
                                onChange={(e) =>
                                    setData('campaign', e.target.value)
                                }
                            />
                        </Field>
                        <Field label="Day" error={errors.day}>
                            <input
                                className={inputs}
                                required
                                type="date"
                                max={props.today}
                                value={data.day}
                                onChange={(e) => setData('day', e.target.value)}
                            />
                        </Field>
                    </>
                )}
                <Field label="Amount (Rp)" error={errors.amount}>
                    <input
                        type="number"
                        className={inputs}
                        required
                        min={0}
                        step="0.01"
                        value={data.amount}
                        onChange={(e) => setData('amount', e.target.value)}
                    />
                </Field>
                <p className="text-sm text-zinc-500">
                    {data.type === 'sku'
                        ? 'Replaces the unit cost for future checkouts. Historical costs stay unchanged.'
                        : 'Replaces the total spend for this campaign and day.'}
                </p>
                <button className="ka-btn primary" disabled={form.processing}>
                    Save cost
                </button>
            </form>
        </Modal>
    );
}
function Metrics({
    rows,
    series,
    compare,
}: {
    rows: Row[];
    series: Row[];
    compare: boolean;
}) {
    return (
        <div className="grid min-w-0 grid-cols-2 gap-3 xl:grid-cols-4">
            {rows.map((row, i) => {
                const Icon = [Wallet, ReceiptText, Layers3, ShoppingBag][i];
                const delta = row.previous
                    ? (100 * (Number(row.value) - Number(row.previous))) /
                      Number(row.previous)
                    : null;
                const key = ['revenue', 'orders', 'units', 'revenue'][i];
                const values = series.map((r) =>
                    i === 3
                        ? Number(r.revenue) / (Number(r.orders) || 1)
                        : Number(r[key]),
                );
                const peak = Math.max(1, ...values);

                return (
                    <section
                        key={i}
                        className={card + ' relative overflow-hidden'}
                    >
                        <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 sm:text-sm">
                            <span
                                className="hidden rounded-lg p-1.5 sm:inline-block"
                                style={{
                                    background: palette[i] + '14',
                                    color: palette[i],
                                }}
                            >
                                <Icon size={16} />
                            </span>
                            {row.metric}
                        </div>
                        <div
                            className="my-3 text-[clamp(16px,1.65vw,26px)] font-semibold tracking-tight tabular-nums"
                            title={format(key, row.value)}
                        >
                            {row.value === null ? (
                                '—'
                            ) : (
                                <>
                                    <span className="sm:hidden">
                                        {key === 'revenue' ? 'Rp' : ''}
                                        {compact.format(Number(row.value))}
                                    </span>
                                    <span className="hidden sm:inline">
                                        {format(key, row.value)}
                                    </span>
                                </>
                            )}
                        </div>
                        <div className="flex min-h-6 items-center justify-between gap-1">
                            {compare ? (
                                <span
                                    title={
                                        'Previous period · ' +
                                        format(key, row.previous)
                                    }
                                    className={
                                        'inline-flex items-center gap-0.5 rounded-full px-2 py-1 text-xs font-medium ' +
                                        (delta === null || delta === 0
                                            ? 'bg-muted text-zinc-600'
                                            : delta > 0
                                              ? 'bg-emerald-50 text-emerald-700'
                                              : 'bg-rose-50 text-rose-700')
                                    }
                                >
                                    {delta === null ? (
                                        row.value ? (
                                            'New'
                                        ) : (
                                            '—'
                                        )
                                    ) : (
                                        <>
                                            {delta !== 0 &&
                                                (delta > 0 ? (
                                                    <ArrowUpRight size={13} />
                                                ) : (
                                                    <ArrowDownRight size={13} />
                                                ))}
                                            {number.format(Math.abs(delta))}%
                                        </>
                                    )}
                                </span>
                            ) : (
                                <span className="text-xs text-zinc-500">
                                    Selected period
                                </span>
                            )}
                            {values.length > 1 && (
                                <svg
                                    className="hidden h-7 w-20 lg:block"
                                    viewBox="0 0 100 30"
                                    aria-hidden
                                >
                                    <polyline
                                        points={values
                                            .map((v, n) =>
                                                [
                                                    (100 * n) /
                                                        (values.length - 1),
                                                    28 - (26 * v) / peak,
                                                ].join(','),
                                            )
                                            .join(' ')}
                                        stroke={palette[i]}
                                        strokeWidth={2}
                                        strokeLinejoin="round"
                                        fill="none"
                                    />
                                </svg>
                            )}
                        </div>
                    </section>
                );
            })}
        </div>
    );
}
function Grid({
    rows,
    visit,
    mini = false,
}: {
    rows: Row[];
    visit: Visit;
    mini?: boolean;
}) {
    const [sort, setSort] = useState({ key: '', desc: true });
    const [page, go] = useState(0);
    const [q, search] = useState('');
    const [pageSize, resize] = useState(mini ? 5 : 10);
    const columns = keys(rows);
    const list = rows.filter((r) =>
        columns.some((k) =>
            String(r[k] ?? '')
                .toLowerCase()
                .includes(q.toLowerCase()),
        ),
    );

    if (sort.key) {
        list.sort(
            (a, b) =>
                (typeof a[sort.key] === 'number' &&
                typeof b[sort.key] === 'number'
                    ? Number(a[sort.key]) - Number(b[sort.key])
                    : String(a[sort.key] ?? '').localeCompare(
                          String(b[sort.key] ?? ''),
                          'en',
                          { numeric: true },
                      )) * (sort.desc ? -1 : 1),
        );
    }

    const first = page * pageSize;

    return (
        <div className="min-w-0">
            {!mini && rows.length > 5 && (
                <div className="ka-between mb-3">
                    <input
                        className="ka-input max-w-full"
                        type="search"
                        placeholder="Search rows"
                        aria-label="Search rows"
                        value={q}
                        onChange={(e) => {
                            search(e.target.value);
                            go(0);
                        }}
                    />
                    <select
                        aria-label="Rows per page"
                        className={inputs}
                        value={pageSize}
                        onChange={(e) => {
                            resize(Number(e.target.value));
                            go(0);
                        }}
                    >
                        {[5, 10, 20, 50].map((n) => (
                            <option key={n} value={n}>
                                {n} rows
                            </option>
                        ))}
                    </select>
                </div>
            )}
            <div className="overflow-auto">
                <table className="w-full text-left text-[13px] whitespace-nowrap">
                    <thead>
                        <tr className="bg-muted text-zinc-600">
                            {columns.map((k) => (
                                <th
                                    className="px-3 py-2 font-medium first:rounded-l-lg last:rounded-r-lg"
                                    key={k}
                                    aria-sort={
                                        sort.key === k
                                            ? sort.desc
                                                ? 'descending'
                                                : 'ascending'
                                            : undefined
                                    }
                                >
                                    <button
                                        className="inline-flex items-center gap-1"
                                        onClick={() => {
                                            setSort({
                                                key: k,
                                                desc:
                                                    sort.key !== k ||
                                                    !sort.desc,
                                            });
                                            go(0);
                                        }}
                                    >
                                        {label(k)}
                                        <ArrowUpDown size={12} />
                                    </button>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                        {list.slice(first, first + pageSize).map((r, n) => (
                            <tr key={n} className="hover:bg-zinc-50">
                                {columns.map((k, i) => {
                                    const text = format(k, r[k]);

                                    return (
                                        <td key={k} className="px-3 py-2.5">
                                            {i === 0 ? (
                                                <div className="flex items-center gap-2 font-medium">
                                                    {r._image && (
                                                        <img
                                                            className="size-9 rounded-xl object-cover"
                                                            src={String(
                                                                r._image,
                                                            )}
                                                            alt=""
                                                            loading="lazy"
                                                        />
                                                    )}
                                                    {r._customer ? (
                                                        <Link
                                                            className="hover:underline"
                                                            href={detail({
                                                                query: {
                                                                    id: Number(
                                                                        r._customer,
                                                                    ),
                                                                },
                                                            })}
                                                        >
                                                            {text}
                                                        </Link>
                                                    ) : [
                                                          'product',
                                                          'category',
                                                          'variant',
                                                          'city',
                                                          'province',
                                                          'courier',
                                                      ].includes(k) && r[k] ? (
                                                        <button
                                                            className="text-left hover:underline"
                                                            onClick={() =>
                                                                visit({
                                                                    [k]: String(
                                                                        r[k],
                                                                    ),
                                                                })
                                                            }
                                                        >
                                                            {text}
                                                        </button>
                                                    ) : (
                                                        text
                                                    )}
                                                </div>
                                            ) : k === 'status' ||
                                              k === 'segment' ||
                                              k === 'class' ? (
                                                <span
                                                    className={
                                                        'rounded-full px-2.5 py-1 text-xs ' +
                                                        (/Critical|Out of stock|Lost|failed|problem/i.test(
                                                            text,
                                                        )
                                                            ? 'bg-rose-50 text-rose-700'
                                                            : /Low stock|risk|Slow|No sales/i.test(
                                                                    text,
                                                                )
                                                              ? 'bg-amber-50 text-amber-800'
                                                              : 'bg-blue-50 text-blue-700')
                                                    }
                                                >
                                                    {text}
                                                </span>
                                            ) : (
                                                <span
                                                    className={
                                                        k === 'growth' && r[k]
                                                            ? Number(r[k]) > 0
                                                                ? 'text-emerald-700'
                                                                : 'text-rose-600'
                                                            : ''
                                                    }
                                                >
                                                    {text}
                                                </span>
                                            )}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {rows.length > pageSize && (
                <div className="ka-between mt-3 text-xs text-zinc-500">
                    <span>
                        {list.length ? first + 1 : 0}–
                        {Math.min(first + pageSize, list.length)} of{' '}
                        {list.length}
                    </span>
                    <div className="flex gap-2">
                        <button
                            className="ka-icon"
                            aria-label="Previous rows"
                            disabled={!page}
                            onClick={() => go(page - 1)}
                        >
                            <ChevronLeft />
                        </button>
                        <button
                            className="ka-icon"
                            aria-label="Next rows"
                            disabled={first + pageSize >= list.length}
                            onClick={() => go(page + 1)}
                        >
                            <ChevronRight />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

function Heat({ rows, visit }: { rows: Row[]; visit: Visit }) {
    const [first, ...columns] = keys(rows);
    const peak = Math.max(
        1,
        ...rows.flatMap((r) => columns.map((k) => Number(r[k]))),
    );

    return (
        <div className="overflow-auto">
            <table className="w-full border-separate border-spacing-1 text-center text-xs whitespace-nowrap">
                <thead>
                    <tr>
                        <th>{label(first)}</th>
                        {columns.map((k) => (
                            <th
                                className="px-1 pb-2 font-medium text-zinc-500"
                                key={k}
                            >
                                {k.replace(':00', '')}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, i) => (
                        <tr key={i}>
                            <th className="pr-3 text-left font-medium">
                                {row[first]}
                            </th>
                            {columns.map((k) => {
                                const v = row[k],
                                    ratio = Number(v) / peak;
                                const text =
                                    v == null
                                        ? '—'
                                        : String(v) +
                                          (first === 'cohort' ? '%' : '');

                                return (
                                    <td
                                        key={k}
                                        title={
                                            row[first] +
                                            ' · ' +
                                            k +
                                            ' · ' +
                                            text
                                        }
                                        className="min-w-7 rounded-lg py-2.5"
                                        style={{
                                            background:
                                                v == null
                                                    ? '#f4f4f5'
                                                    : 'rgba(37,99,235,' +
                                                      (0.06 + ratio * 0.94) +
                                                      ')',
                                            color:
                                                ratio > 0.55
                                                    ? 'white'
                                                    : '#203257',
                                        }}
                                    >
                                        {first === 'capacity' && v !== null ? (
                                            <button
                                                className="w-full font-semibold"
                                                aria-label={
                                                    row[first] +
                                                    ' ' +
                                                    k +
                                                    ' · ' +
                                                    text
                                                }
                                                onClick={() =>
                                                    visit({
                                                        capacity: String(
                                                            row[first],
                                                        ),
                                                        color: k.trim(),
                                                    })
                                                }
                                            >
                                                {text}
                                            </button>
                                        ) : (
                                            text
                                        )}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="mt-3 flex items-center justify-end gap-2 text-xs text-zinc-500">
                Low
                <span className="h-2 w-28 rounded-full bg-linear-to-r from-blue-50 to-blue-600" />
                High
            </div>
        </div>
    );
}
function Chart({
    panel,
    metric,
    rows,
    compare,
    visit,
    expand,
}: {
    panel: Panel;
    metric: string;
    rows: Row[];
    compare: boolean;
    visit: Visit;
    expand: () => void;
}) {
    const { type } = panel;
    const [dim, ...values] = keys(rows);
    const total = rows.reduce((sum, r) => sum + Math.abs(Number(r[metric])), 0);
    const color = (r: Row, i: number) =>
        dim === 'color' && /^#[0-9a-f]{6}$/i.test(String(r._hex))
            ? String(r._hex)
            : palette[i % palette.length];
    const click = (r: Row) => {
        if (
            [
                'capacity',
                'color',
                'city',
                'province',
                'category',
                'method',
                'product',
            ].includes(dim) &&
            r[dim]
        ) {
            visit({ [dim]: String(r[dim]) });
        } else {
            expand();
        }
    };

    if (type === 'map') {
        return (
            <Suspense
                fallback={<div className="h-80 animate-pulse bg-muted" />}
            >
                <SalesMap rows={rows} metric={metric} visit={visit} />
            </Suspense>
        );
    }

    if (type === 'heat') {
        return <Heat rows={rows} visit={visit} />;
    }

    if (type === 'facts' || type === 'insights') {
        return (
            <div className="divide-y divide-zinc-100">
                {rows.map((r, i) =>
                    type === 'facts' ? (
                        <div className="ka-between py-3" key={i}>
                            <span className="text-zinc-600">{r.metric}</span>
                            <strong>
                                {format(
                                    r.unit === 'Rp' ? 'amount' : '',
                                    r.value,
                                )}
                                {r.value != null && r.unit === '%' ? '%' : ''}
                            </strong>
                        </div>
                    ) : (
                        <button
                            key={i}
                            className="flex w-full items-center gap-3 py-2 text-left text-[13px] hover:text-blue-700"
                            onClick={() => visit({ tab: String(r._tab) })}
                        >
                            <span
                                className="size-2 shrink-0 rounded-full"
                                style={{
                                    background: palette[i % palette.length],
                                }}
                            />
                            <span className="flex-1">
                                <strong className="block text-xs font-medium text-zinc-500">
                                    {r.signal}
                                </strong>
                                {r.finding}
                            </span>
                            <ArrowUpRight size={15} />
                        </button>
                    ),
                )}
            </div>
        );
    }

    if (type === 'bars' || type === 'donut') {
        const max = Math.max(
            ...rows.map((r) => Math.abs(Number(r[metric]))),
            1,
        );

        return (
            <div
                className={
                    type === 'donut'
                        ? 'flex flex-wrap items-center gap-5 [&>div:last-child]:min-w-[min(100%,190px)]'
                        : ''
                }
            >
                {type === 'donut' && total > 0 && (
                    <div className="relative mx-auto size-40">
                        <PieChart width={160} height={160}>
                            <Pie
                                data={rows}
                                dataKey={metric}
                                nameKey={dim}
                                innerRadius={54}
                                outerRadius={76}
                                paddingAngle={3}
                                cornerRadius={4}
                                isAnimationActive={false}
                                onClick={(_, i) => click(rows[i])}
                            >
                                {rows.map((r, i) => (
                                    <Cell
                                        key={i}
                                        fill={color(r, i)}
                                        stroke="#e4e4e7"
                                        cursor="pointer"
                                    />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
                            <strong className="text-xl">
                                {compact.format(total)}
                            </strong>
                            <small>{label(metric)}</small>
                        </div>
                    </div>
                )}
                <div className="grid min-w-0 flex-1 gap-4">
                    {rows.map((r, i) => (
                        <button
                            key={i}
                            onClick={() => click(r)}
                            className="grid min-w-0 grid-cols-1 gap-2 text-left text-[13px]"
                            title={
                                String(r[dim]) +
                                ' · ' +
                                format(metric, r[metric])
                            }
                        >
                            <span className="flex items-center gap-2">
                                {type === 'donut' && (
                                    <span
                                        className="size-3 shrink-0 rounded-full border"
                                        style={{ background: color(r, i) }}
                                    />
                                )}
                                <span className="min-w-0 flex-1 truncate">
                                    {r[dim] || 'Unknown'}
                                </span>
                                <strong className="font-medium">
                                    {format(metric, r[metric])}
                                </strong>
                                {type === 'donut' && total > 0 && (
                                    <span className="text-xs text-zinc-500">
                                        {Math.round(
                                            (100 * Number(r[metric])) / total,
                                        )}
                                        %
                                    </span>
                                )}
                            </span>
                            {type === 'bars' && (
                                <span className="h-2 rounded-full bg-zinc-100">
                                    <span
                                        className="block h-full rounded-full"
                                        style={{
                                            background:
                                                Number(r[metric]) < 0
                                                    ? '#ed647d'
                                                    : palette[
                                                          i % palette.length
                                                      ],
                                            width:
                                                (100 *
                                                    Math.abs(
                                                        Number(r[metric]),
                                                    )) /
                                                    max +
                                                '%',
                                        }}
                                    />
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    const grid = (
        <CartesianGrid
            vertical={false}
            stroke="#eff1f5"
            strokeDasharray="4 4"
        />
    );
    const axes = (
        <>
            <XAxis
                dataKey={dim}
                tickLine={false}
                axisLine={false}
                minTickGap={25}
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => String(v).replace(/^\d{4}-/, '')}
            />
            <YAxis
                width={52}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => compact.format(v)}
            />
        </>
    );
    const tip = (
        <Tooltip
            contentStyle={{
                borderRadius: 14,
                borderColor: '#eee',
                fontSize: 12,
            }}
            formatter={(v, n) => [
                format(String(n).replace('prior_', ''), Number(v)),
                label(String(n)),
            ]}
        />
    );

    return (
        <div className="h-64 min-w-0" onDoubleClick={expand}>
            <ResponsiveContainer width="100%" height="100%">
                {type === 'trend' ? (
                    <AreaChart
                        data={rows}
                        onClick={expand}
                        margin={{ top: 12, right: 14, bottom: 0, left: 0 }}
                    >
                        <defs>
                            <linearGradient
                                id="salesFill"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                            >
                                <stop
                                    offset="0%"
                                    stopColor="#3876ff"
                                    stopOpacity={0.27}
                                />
                                <stop
                                    offset="100%"
                                    stopColor="#3876ff"
                                    stopOpacity={0.01}
                                />
                            </linearGradient>
                        </defs>
                        {grid}
                        {axes}
                        {tip}
                        {compare && (
                            <Area
                                type="monotone"
                                dataKey={'prior_' + metric}
                                stroke="#a5aebf"
                                fill="none"
                                strokeDasharray="5 5"
                                strokeWidth={1.7}
                                isAnimationActive={false}
                            />
                        )}
                        <Area
                            type="monotone"
                            dataKey={metric}
                            stroke="#326af7"
                            fill="url(#salesFill)"
                            strokeWidth={2.6}
                            dot={rows.length === 1}
                            isAnimationActive={false}
                        />
                    </AreaChart>
                ) : type === 'scatter' ? (
                    <ScatterChart onClick={expand}>
                        {grid}
                        <XAxis dataKey="units" name="Units" type="number" />
                        <YAxis
                            dataKey="sales"
                            name="Sales"
                            type="number"
                            tickFormatter={(v) => compact.format(v)}
                        />
                        <ZAxis
                            dataKey="available"
                            range={[60, 500]}
                            name="Stock"
                        />
                        <Tooltip
                            content={({ active, payload }) => {
                                const r = payload?.[0]?.payload;

                                return active && r ? (
                                    <div className="rounded-lg border bg-white p-3">
                                        {r.product}
                                        <br />
                                        {r.units} units ·{' '}
                                        {format('sales', r.sales)}
                                        <br />
                                        {r.available} available
                                    </div>
                                ) : null;
                            }}
                        />
                        <Scatter
                            data={rows}
                            fill="#4479f9"
                            fillOpacity={0.68}
                        />
                    </ScatterChart>
                ) : type === 'pareto' ? (
                    <ComposedChart data={rows} onClick={expand}>
                        {grid}
                        {axes}
                        <YAxis
                            yAxisId="percent"
                            orientation="right"
                            domain={[0, 100]}
                        />
                        {tip}
                        <Bar dataKey="sales" fill={palette[0]} />
                        <Line
                            dataKey="cumulative"
                            yAxisId="percent"
                            stroke={palette[3]}
                            dot={false}
                        />
                    </ComposedChart>
                ) : type === 'columns' ? (
                    <BarChart data={rows} onClick={expand}>
                        {grid}
                        {axes}
                        {tip}
                        <Bar
                            dataKey={metric}
                            fill={palette[0]}
                            radius={[7, 7, 0, 0]}
                        />
                    </BarChart>
                ) : type === 'stack' ? (
                    <BarChart data={rows} onClick={expand}>
                        {grid}
                        {axes}
                        {tip}
                        <Legend />
                        {values.map((k, i) => (
                            <Bar
                                key={k}
                                stackId="total"
                                dataKey={k}
                                fill={palette[i]}
                            />
                        ))}
                    </BarChart>
                ) : (
                    <LineChart data={rows} onClick={expand}>
                        {grid}
                        {axes}
                        {tip}
                        <Legend />
                        {values.map((k, i) => (
                            <Line
                                key={k}
                                name={k}
                                dataKey={k}
                                stroke={palette[i]}
                                strokeWidth={2}
                                dot={rows.length === 1}
                            />
                        ))}
                    </LineChart>
                )}
            </ResponsiveContainer>
        </div>
    );
}
function ReportPanel({
    panel,
    visit,
    compare,
    overview,
}: {
    panel: Panel;
    visit: Visit;
    compare: boolean;
    overview: boolean;
}) {
    const { title, type, rows, note } = panel;
    const [expanded, show] = useState(false);
    const [limit, setLimit] = useState(5);
    const metrics = keys(rows).filter(
        (k) =>
            (rows.some((r) => typeof r[k] === 'number') &&
                !k.startsWith('prior_') &&
                ![
                    'growth',
                    'profit',
                    'products',
                    'available',
                    'share',
                    'cities',
                    'shipping_ratio',
                    'hours',
                    'avg_shipping',
                ].includes(k)) ||
            (type === 'bars' && title === 'Fulfillment time' && k === 'hours'),
    );
    const [metric, setMetric] = useState(
        title === 'Sales by category' ? 'units' : (metrics[0] ?? ''),
    );
    const ranked = [
        'Sales by category',
        'Top buying cities',
        'Sales by province',
        'Wishlist vs. sales',
        'Sales by capacity',
        'Flash Sale ranking',
    ].includes(title);
    const visible =
        ranked && type === 'bars'
            ? [...rows]
                  .sort((a, b) => Number(b[metric]) - Number(a[metric]))
                  .slice(0, limit)
            : rows;
    const wide = ['table', 'heat', 'map', 'pareto', 'insights'].includes(type);
    const span = overview
        ? ['trend', 'table'].includes(type)
            ? 'xl:col-span-2'
            : ''
        : wide || type === 'trend'
          ? 'xl:col-span-2'
          : '';
    const mini = overview && type === 'table';
    const table = mini
        ? rows.map((r) => ({
              product: r.product,
              units: r.units,
              sales: r.sales,
              growth: r.growth,
              _image: r._image,
          }))
        : rows;

    return (
        <section className={card + ' ' + span}>
            <header className="ka-between mb-4">
                <h2 className="font-semibold!">{title}</h2>
                <div className="flex flex-wrap items-center gap-1.5">
                    {rows.length > 0 &&
                        metrics.length > 1 &&
                        ['bars', 'columns', 'donut', 'trend', 'map'].includes(
                            type,
                        ) && (
                            <select
                                aria-label={title + ' metric'}
                                className="max-w-32 rounded-full bg-muted px-2 py-1.5 text-xs"
                                value={metric}
                                onChange={(e) => setMetric(e.target.value)}
                            >
                                {metrics
                                    .filter(
                                        (k) =>
                                            type !== 'trend' ||
                                            [
                                                'revenue',
                                                'orders',
                                                'units',
                                                'buyers',
                                            ].includes(k),
                                    )
                                    .map((k) => (
                                        <option key={k} value={k}>
                                            {label(k)}
                                        </option>
                                    ))}
                            </select>
                        )}
                    {ranked && type === 'bars' && rows.length > 5 && (
                        <select
                            className="rounded-full bg-muted px-2 py-1.5 text-xs"
                            value={limit}
                            onChange={(e) => setLimit(Number(e.target.value))}
                            aria-label={title + ' limit'}
                        >
                            {[5, 10, 20].map((n) => (
                                <option key={n} value={n}>
                                    Top {n}
                                </option>
                            ))}
                        </select>
                    )}
                    {rows.length > 0 && (
                        <button
                            aria-label={'Expand ' + title}
                            className="ka-icon"
                            onClick={() => show(true)}
                        >
                            <Expand size={15} />
                        </button>
                    )}
                </div>
            </header>
            {!rows.length ? (
                <div className="grid min-h-28 place-content-center justify-items-center gap-2 rounded-2xl bg-zinc-50 text-sm text-zinc-500">
                    <ChartNoAxesColumn size={20} />
                    No matching data
                </div>
            ) : type === 'table' ? (
                <Grid rows={table} visit={visit} mini={mini} />
            ) : (
                <Chart
                    panel={panel}
                    metric={metric}
                    rows={visible}
                    compare={compare}
                    visit={visit}
                    expand={() => show(true)}
                />
            )}
            {note && (
                <p className="mt-4 text-xs leading-5 text-zinc-500">
                    {note}
                    {type === 'trend' && compare
                        ? ' · Dashed line shows the prior period'
                        : ''}
                </p>
            )}
            {expanded && (
                <Modal title={title} close={() => show(false)} wide>
                    <Grid
                        rows={rows}
                        visit={(data) => {
                            show(false);
                            visit(data);
                        }}
                    />
                </Modal>
            )}
        </section>
    );
}

export default function Analytics(props: Props) {
    const { panels, tabs, filters: f, options } = props;
    const [dialog, set] = useState('');
    const [loading, busy] = useState(false);
    const overview = f.tab === 'Overview';
    const tabsRef = useRef<HTMLElement>(null);
    useEffect(() => {
        const nav = tabsRef.current;
        const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');

        if (nav && active && nav.scrollWidth > nav.clientWidth) {
            nav.scrollLeft =
                active.offsetLeft -
                nav.offsetLeft -
                (nav.clientWidth - active.offsetWidth) / 2;
        }
    }, [f.tab]);
    function visit(changes: Filters) {
        const next = { ...f, ...changes };

        if (changes.period && changes.period !== 'Custom') {
            delete next.from;
            delete next.to;
            delete next.interval;

            if (f.period === 'All time') {
                next.compare = '1';
            }
        }

        router.get(
            index.url(),
            Object.fromEntries(
                Object.entries(next).filter(([, v]) => v !== ''),
            ),
            {
                preserveScroll: !changes.tab,
                replace: !changes.tab,
                onStart: () => busy(true),
                onFinish: () => busy(false),
                onError: (errors) =>
                    toast.error(String(Object.values(errors)[0])),
            },
        );
    }
    const compare = !!Number(f.compare);
    const picked = Object.keys(options).filter((k) => f[k]);

    return (
        <>
            <Head title="Analytics" />
            <div className="ka-title">
                <div className="flex items-center gap-3">
                    <h1 className="font-semibold!">Analytics</h1>
                    <select
                        aria-label="Data source"
                        className={
                            'rounded-full px-2.5 py-1 text-xs font-medium ' +
                            (f.source === 'Live'
                                ? 'bg-emerald-50 text-emerald-800'
                                : 'bg-amber-50 text-amber-900')
                        }
                        value={f.source}
                        onChange={(e) => visit({ source: e.target.value })}
                    >
                        {['Live', 'Demo', 'All'].map((s) => (
                            <option value={s} key={s}>
                                {s} data
                            </option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {['Sales', 'Marketing', 'Inventory'].includes(f.tab) && (
                        <button className="ka-btn" onClick={() => set('costs')}>
                            <SlidersHorizontal />
                            Record costs
                        </button>
                    )}
                    <label className="ka-btn">
                        <CalendarDays />
                        <select
                            aria-label="Date range"
                            value={f.period}
                            onChange={(e) =>
                                e.target.value === 'Custom'
                                    ? set('filters')
                                    : visit({ period: e.target.value })
                            }
                        >
                            {periods.map((p) => (
                                <option key={p}>{p}</option>
                            ))}
                        </select>
                    </label>
                    <button className="ka-btn" onClick={() => set('filters')}>
                        <Filter />
                        Filters{picked.length > 0 && ' (' + picked.length + ')'}
                    </button>
                    <a
                        className="ka-btn primary"
                        href={index.url({ query: { ...f, export: 1 } })}
                    >
                        <Download />
                        Export CSV
                    </a>
                </div>
            </div>
            <nav
                className="flex max-w-full gap-1 overflow-x-auto border-b [&_button]:rounded-none!"
                ref={tabsRef}
                aria-label="Analytics reports"
            >
                {tabs.map((t) => (
                    <button
                        key={t}
                        className={
                            'shrink-0 border-b-2 px-3 py-3 text-sm font-medium ' +
                            (f.tab === t
                                ? 'border-black text-black'
                                : 'border-transparent text-zinc-500 hover:text-black')
                        }
                        aria-current={f.tab === t ? 'page' : undefined}
                        onClick={() => visit({ tab: t })}
                    >
                        {t}
                    </button>
                ))}
            </nav>
            <div className="ka-between text-xs text-zinc-600">
                <button onClick={() => set('filters')}>
                    {f.from} — {f.to} · WIB
                </button>
                <div className="flex flex-wrap items-center gap-4">
                    {f.period !== 'All time' && (
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={compare}
                                onChange={() =>
                                    visit({ compare: compare ? '0' : '1' })
                                }
                            />
                            Compare previous period
                        </label>
                    )}
                    <select
                        aria-label="Chart interval"
                        className="font-medium text-zinc-800"
                        value={f.interval}
                        onChange={(e) => visit({ interval: e.target.value })}
                    >
                        {['Daily', 'Weekly', 'Monthly'].map((k) => (
                            <option key={k}>{k}</option>
                        ))}
                    </select>
                </div>
            </div>
            {picked.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {picked.map((k) => (
                        <button
                            key={k}
                            className="ka-btn"
                            onClick={() => visit({ [k]: '' })}
                        >
                            {label(k)} · {f[k]}
                            <X />
                        </button>
                    ))}
                    <p className="w-full text-xs text-zinc-500">
                        Totals include full matching orders. Product sales and
                        units include only matching items. Stock, carts,
                        wishlist and traffic have their own scope.
                    </p>
                </div>
            )}
            {loading ? (
                <div
                    role="status"
                    className="grid animate-pulse grid-cols-2 gap-4"
                >
                    <span className="sr-only">Loading analytics</span>
                    {[1, 2, 3, 4].map((v) => (
                        <div key={v} className="h-48 rounded-3xl bg-muted" />
                    ))}
                </div>
            ) : (
                <>
                    <Metrics
                        rows={panels[0].rows}
                        series={
                            panels.find((p) => p.type === 'trend')?.rows ?? []
                        }
                        compare={compare}
                    />
                    <div
                        className={
                            'grid min-w-0 gap-4 ' +
                            (overview ? 'xl:grid-cols-3' : 'xl:grid-cols-2')
                        }
                    >
                        {panels.slice(1).map((p) => (
                            <ReportPanel
                                key={p.title}
                                panel={p}
                                compare={compare}
                                visit={visit}
                                overview={overview}
                            />
                        ))}
                    </div>
                </>
            )}
            {dialog === 'filters' && (
                <FiltersModal
                    props={props}
                    close={() => set('')}
                    visit={visit}
                />
            )}
            {dialog === 'costs' && (
                <Costs props={props} close={() => set('')} />
            )}
        </>
    );
}
