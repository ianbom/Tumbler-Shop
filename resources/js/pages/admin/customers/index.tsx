import { Link, router } from '@inertiajs/react';
import {
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    Filter,
    UserCheck,
    UserPlus,
    Users,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import CustomerForm from '@/components/admin/customer-form';
import { Find, Menu, money } from '@/components/admin/shared';
import type { Customer } from '@/data/admin/customers';
import { index, detail, status } from '@/routes/admin/customers';
const headings = {
    name: 'Name',
    phone: 'Phone',
    orders: 'Total orders',
    spent: 'Total spent',
    last: 'Last order',
};
type Props = {
    customers: {
        data: Customer[];
        current_page: number;
        last_page: number;
        from: number | null;
        to: number | null;
        total: number;
    };
    stats: number[];
    filters: {
        filter: string;
        search: string | null;
        sort: string;
        direction: string;
        page?: number;
    };
};
export default function Customers({ customers, filters, stats }: Props) {
    const { data: visible, current_page: page } = customers;
    const { filter } = filters;
    const [adding, add] = useState(false);
    const [checked, check] = useState<number[]>([]);
    const [query, search] = useState(filters.search ?? '');
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    function visit(patch: Partial<Props['filters']>) {
        clearTimeout(timer.current);
        check([]);
        router.get(
            index.url(),
            { ...filters, search: query, page: 1, ...patch },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    return (
        <>
            <div className="ka-title">
                <h1 className="font-semibold">Customers</h1>
                <button
                    className="ka-btn primary"
                    onClick={() => {
                        clearTimeout(timer.current);
                        add(true);
                    }}
                >
                    <UserPlus />
                    Add Customer
                </button>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
                {[Users, UserCheck, UserPlus].map((Icon, i) => (
                    <div className="ka-card space-y-6 p-6" key={i}>
                        <h2 title={i === 2 ? 'Last 30 days' : undefined}>
                            {['Total', 'Active', 'New'][i]} Customers
                        </h2>
                        <div className="flex items-center gap-2 text-2xl font-bold">
                            <Icon size={20} />
                            {stats[i]}
                        </div>
                    </div>
                ))}
            </div>
            <section className="ka-card overflow-hidden">
                <div className="flex flex-wrap gap-3 p-6 pb-4">
                    <div className="w-96 max-w-full">
                        <Find
                            label="Search customers"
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
                    </div>
                    <Menu
                        trigger={
                            <>
                                <Filter />
                                {filter === 'All' ? 'Add filter' : filter}
                            </>
                        }
                        className="ka-btn"
                        label="Add filter"
                    >
                        {['All', 'Active', 'Inactive'].map((t) => (
                            <button
                                key={t}
                                onClick={() => {
                                    visit({ filter: t });
                                }}
                            >
                                {t}
                            </button>
                        ))}
                    </Menu>
                </div>
                <div className="overflow-x-auto">
                    <table className="ka-table">
                        <thead>
                            <tr>
                                <th className="w-10">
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
                                {(
                                    Object.keys(
                                        headings,
                                    ) as (keyof typeof headings)[]
                                ).map((key) => (
                                    <th
                                        key={key}
                                        className={
                                            key === 'last'
                                                ? 'text-sm'
                                                : undefined
                                        }
                                    >
                                        <button
                                            className="flex items-center gap-2 uppercase"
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
                                            {headings[key]}
                                            <ArrowUpDown size={14} />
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
                                            type="checkbox"
                                            aria-label={'Select ' + r.name}
                                            checked={checked.includes(r.id)}
                                            onChange={(e) =>
                                                check(
                                                    e.target.checked
                                                        ? [...checked, r.id]
                                                        : checked.filter(
                                                              (id) =>
                                                                  id !== r.id,
                                                          ),
                                                )
                                            }
                                        />
                                    </td>
                                    <td>
                                        <Link
                                            href={detail({
                                                query: { id: r.id },
                                            })}
                                            className="flex items-center gap-3 font-medium"
                                        >
                                            {r.avatar_url ? (
                                                <img
                                                    src={r.avatar_url}
                                                    className="size-8 rounded-full object-cover"
                                                    alt=""
                                                />
                                            ) : (
                                                <span className="grid size-8 place-items-center rounded-full bg-muted">
                                                    {r.name[0]}
                                                </span>
                                            )}
                                            {r.name}
                                        </Link>
                                    </td>
                                    <td className="text-muted-foreground">
                                        {r.phone ?? '—'}
                                    </td>
                                    <td>{r.orders_count}</td>
                                    <td>{money(r.spent)}</td>
                                    <td>{r.last ?? '—'}</td>
                                    <td>
                                        <Menu>
                                            <Link
                                                href={detail({
                                                    query: { id: r.id },
                                                })}
                                            >
                                                View details
                                            </Link>
                                            <button
                                                onClick={() => {
                                                    router.patch(
                                                        status.url(r.id),
                                                        {
                                                            is_active:
                                                                !r.active,
                                                        },
                                                        {
                                                            preserveScroll: true,
                                                            onSuccess: () => {
                                                                check([]);

                                                                if (
                                                                    page > 1 &&
                                                                    visible.length ===
                                                                        1 &&
                                                                    filter !==
                                                                        'All'
                                                                ) {
                                                                    visit({
                                                                        page:
                                                                            page -
                                                                            1,
                                                                    });
                                                                }
                                                            },
                                                        },
                                                    );
                                                }}
                                            >
                                                {r.active
                                                    ? 'Deactivate'
                                                    : 'Activate'}
                                            </button>
                                        </Menu>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {!visible.length && (
                        <p className="p-8 text-center">No matching customers</p>
                    )}
                </div>
            </section>
            <div className="ka-title">
                Showing {customers.from ?? 0} to {customers.to ?? 0} of{' '}
                {customers.total} results
                <div className="flex gap-2">
                    <button
                        className="ka-btn"
                        disabled={page <= 1}
                        onClick={() => visit({ page: page - 1 })}
                    >
                        <ChevronLeft />
                        Previous
                    </button>
                    <button
                        className="ka-btn"
                        disabled={page >= customers.last_page}
                        onClick={() => visit({ page: page + 1 })}
                    >
                        Next
                        <ChevronRight />
                    </button>
                </div>
            </div>
            {adding && (
                <CustomerForm
                    close={() => {
                        add(false);
                    }}
                />
            )}
        </>
    );
}
