import {
    CircleDollarSign,
    CircleUserRound,
    Eye,
    Plus,
    TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
} from 'recharts';
import { exportRows, useDemo } from '@/components/admin/demo';
import { Avatar, Menu, Stars, Tabs } from '@/components/admin/shared';
import { days, months } from '@/data/admin/dashboard';
const ranges = ['12 months', '30 days', '7 days', '24 hours'];
const labels = [
    months,
    Array.from({ length: 30 }, (_, i) => String(i + 1)),
    days,
    Array.from({ length: 24 }, (_, i) => i + ':00'),
];
const data = [
    'Sienna Hewitt',
    'Ammar Foley',
    'Pippa Wilkinson',
    'Olly Schroeder',
].map((name, i) => ({
    name,
    email: [
        'hello@siennahewitt.com',
        'ammar@ammarfoley.com',
        'pippa@pippawilkinson.com',
        'ollys@gmail.com',
    ][i],
    progress: [70, 60, 30, 80][i],
    rating: [4, 5, 4, 0][i],
    active: true,
}));
export default function Analytics() {
    const [range, set] = useState(ranges[0]),
        [sorted, sort] = useState(0);
    const [rows, save] = useDemo('analytics', data),
        [checked, check] = useState<string[]>([]);
    const i = ranges.indexOf(range);
    const chart = labels[i].map((label, n) => ({
        label,
        visits: Math.round(
            ((42 +
                n * 1.6 +
                19 * Math.sin(n * 1.64) +
                10 * Math.cos(n * 0.46)) *
                100) /
                (i + 1),
        ),
    }));

    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[CircleDollarSign, Eye, CircleUserRound].map((Icon, n) => (
                    <section
                        key={n}
                        className="ka-card flex items-center gap-2 p-6 lg:max-xl:p-4 xl:gap-4"
                    >
                        <Icon className="size-12 rounded-xl border p-3" />
                        <div className="grow">
                            {['Sales', 'Views', 'Active now'][n]}
                            <p className="text-3xl">
                                {['8,224', '32,640', '88'][n]}
                            </p>
                        </div>
                        <TrendingUp size={16} />
                        {[2, 6, 4][n]}%
                    </section>
                ))}
            </div>
            <div className="ka-title mt-4 max-lg:flex-col max-lg:items-start">
                <h2 className="text-xl">Store traffic</h2>
                <div className="flex max-w-full min-w-0 gap-2">
                    <Tabs items={ranges} value={range} onChange={set} />
                    <button
                        className="ka-btn"
                        onClick={() =>
                            exportRows('traffic', [
                                [range, 'Visits'],
                                ...chart.map((c) => [c.label, c.visits]),
                            ])
                        }
                        title="Export traffic"
                        aria-label="Export traffic"
                    >
                        <Plus />
                    </button>
                </div>
            </div>
            <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={chart} margin={{ left: 8, right: 14, top: 8 }}>
                    <defs>
                        <linearGradient
                            id="traffic"
                            x1="0"
                            x2="0"
                            y1="0"
                            y2="1"
                        >
                            <stop
                                offset="0"
                                stopColor="#b91c3c"
                                stopOpacity=".25"
                            />
                            <stop
                                offset="1"
                                stopColor="#b91c3c"
                                stopOpacity="0"
                            />
                        </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#f4e9ec" />
                    <XAxis
                        dataKey="label"
                        tickMargin={12}
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <Tooltip />
                    <Area
                        dataKey="visits"
                        strokeWidth={2}
                        type="monotone"
                        stroke="#b91c3c"
                        fill="url(#traffic)"
                        isAnimationActive={false}
                    />
                </AreaChart>
            </ResponsiveContainer>
            <div className="ka-title mt-4">
                <h2 className="text-xl">Recent customers</h2>
                <Menu>
                    <button
                        onClick={() =>
                            exportRows(
                                'customers',
                                rows
                                    .filter(
                                        (r) =>
                                            !checked.length ||
                                            checked.includes(r.name),
                                    )
                                    .map((r) => [r.name, r.email, r.progress]),
                            )
                        }
                    >
                        Export customers
                    </button>
                </Menu>
            </div>
            <div className="overflow-x-auto rounded-2xl">
                <table className="ka-table">
                    <thead>
                        <tr>
                            <th className="w-10">
                                <input
                                    aria-label="Select all"
                                    type="checkbox"
                                    checked={checked.length === rows.length}
                                    onChange={(e) =>
                                        check(
                                            e.target.checked
                                                ? rows.map((r) => r.name)
                                                : [],
                                        )
                                    }
                                />
                            </th>
                            <th>
                                <button
                                    onClick={() => sort(sorted === 1 ? -1 : 1)}
                                >
                                    Customer ↕
                                </button>
                            </th>
                            <th>Status</th>
                            <th>Progress</th>
                            <th>Rating</th>
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {[...rows]
                            .sort(
                                (a, b) => sorted * a.name.localeCompare(b.name),
                            )
                            .map((r, n) => (
                                <tr key={r.name}>
                                    <td>
                                        <input
                                            type="checkbox"
                                            aria-label={'Select ' + r.name}
                                            checked={checked.includes(r.name)}
                                            onChange={(e) =>
                                                check(
                                                    e.target.checked
                                                        ? [...checked, r.name]
                                                        : checked.filter(
                                                              (t) =>
                                                                  t !== r.name,
                                                          ),
                                                )
                                            }
                                        />
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <Avatar
                                                id={[1, 2, 3, 4][n]}
                                                size={40}
                                            />
                                            <div>
                                                {r.name}
                                                <p className="text-muted-foreground">
                                                    {r.email}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="rounded-full border px-2 text-xs">
                                            ● {r.active ? 'Enrolled' : 'Paused'}
                                        </span>
                                    </td>
                                    <td>
                                        <progress
                                            className="mr-4 h-3 w-40 accent-primary"
                                            max="100"
                                            value={r.progress}
                                        />
                                        {r.progress}%
                                    </td>
                                    <td>
                                        {r.rating ? (
                                            <Stars rating={r.rating} />
                                        ) : (
                                            'Not yet rated'
                                        )}
                                    </td>
                                    <td>
                                        <Menu label="Row actions">
                                            <button
                                                onClick={() =>
                                                    save(
                                                        rows.map((x) =>
                                                            x.name === r.name
                                                                ? {
                                                                      ...x,
                                                                      active: !x.active,
                                                                  }
                                                                : x,
                                                        ),
                                                    )
                                                }
                                            >
                                                {r.active ? 'Pause' : 'Enroll'}
                                            </button>
                                        </Menu>
                                    </td>
                                </tr>
                            ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}
