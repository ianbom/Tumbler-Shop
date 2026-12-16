import { Link } from '@inertiajs/react';
import {
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    Filter,
    UserCheck,
    UserPlus,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { useDemo } from '@/components/admin/demo';
import { Avatar, Find, Menu, Modal } from '@/components/admin/shared';
import { customers } from '@/data/admin/customers';
import { detail } from '@/routes/admin/customers';
const headings = {
    name: 'Name',
    phone: 'Phone',
    orders: 'Total orders',
    spent: 'Total spent',
    last: 'Last order',
};
export default function Customers() {
    const [rows, set] = useDemo('customers', customers);
    const [query, search] = useState(''),
        [filter, by] = useState('All'),
        [adding, add] = useState(false);
    const [page, go] = useState(0),
        [checked, check] = useState<number[]>([]);
    const [sorting, sort] = useState<{
        key: keyof typeof headings | 'id';
        dir: number;
    }>({ key: 'id', dir: 1 });
    const filtered = rows
        .filter(
            (r) =>
                (filter === 'All' || (filter === 'Active') === r.active) &&
                (r.name + r.email + r.phone)
                    .toLowerCase()
                    .includes(query.toLowerCase()),
        )
        .sort(
            (a, b) =>
                String(a[sorting.key]).localeCompare(
                    String(b[sorting.key]),
                    'en',
                    { numeric: true },
                ) * sorting.dir,
        );
    const offset = page * 10,
        visible = filtered.slice(offset, offset + 10);

    return (
        <>
            <div className="ka-title">
                <h1 className="font-bold">Customers</h1>
                <button className="ka-btn primary" onClick={() => add(true)}>
                    <UserPlus />
                    Add Customer
                </button>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
                {[Users, UserCheck, UserPlus].map((Icon, i) => (
                    <div className="ka-card space-y-6 p-6" key={i}>
                        <h2>{['Total', 'Active', 'New'][i]} Customers</h2>
                        <div className="flex items-center gap-2 text-2xl font-bold">
                            <Icon size={20} />
                            {
                                [
                                    rows.length,
                                    rows.filter((r) => r.active).length,
                                    rows.length - customers.length,
                                ][i]
                            }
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
                                go(0);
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
                                    by(t);
                                    go(0);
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
                                    <th key={key}>
                                        <button
                                            className="flex items-center gap-2 uppercase"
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
                                            {[1, 2, 4, 6, 8].includes(r.id) ? (
                                                <Avatar size={32} id={r.id} />
                                            ) : (
                                                <span className="grid size-8 place-items-center rounded-full bg-muted">
                                                    {r.name[0]}
                                                </span>
                                            )}
                                            {r.name}
                                        </Link>
                                    </td>
                                    <td className="text-muted-foreground">
                                        {r.phone}
                                    </td>
                                    <td>{r.orders}</td>
                                    <td>{r.spent.toLocaleString('en-US')}</td>
                                    <td>{r.last}</td>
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
                                                    set(
                                                        rows.map((x) =>
                                                            x.id === r.id
                                                                ? {
                                                                      ...x,
                                                                      active: !x.active,
                                                                  }
                                                                : x,
                                                        ),
                                                    );
                                                    go(0);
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
                Showing {filtered.length ? offset + 1 : 0} to{' '}
                {offset + visible.length} of {filtered.length} results
                <div className="flex gap-2">
                    <button
                        className="ka-btn"
                        disabled={!page}
                        onClick={() => go(page - 1)}
                    >
                        <ChevronLeft />
                        Previous
                    </button>
                    <button
                        className="ka-btn"
                        disabled={offset + 10 >= filtered.length}
                        onClick={() => go(page + 1)}
                    >
                        Next
                        <ChevronRight />
                    </button>
                </div>
            </div>
            {adding && (
                <Modal title="Add Customer" close={() => add(false)}>
                    <p>Fill in the details below to create a new customer.</p>
                    <form
                        className="grid gap-4"
                        onSubmit={(e) => {
                            e.preventDefault();
                            const d = new FormData(e.currentTarget);
                            set([
                                {
                                    id: rows.length,
                                    name: String(d.get('name')),
                                    phone: String(d.get('phone')),
                                    email: String(d.get('email')),
                                    orders: 0,
                                    spent: 0,
                                    last: '—',
                                    active: true,
                                },
                                ...rows,
                            ]);
                            go(0);
                            by('All');
                            search('');
                            sort({ key: 'id', dir: -1 });
                            add(false);
                        }}
                    >
                        {['name', 'email', 'phone'].map((k) => (
                            <label key={k} className="grid gap-2 capitalize">
                                {k}
                                <input
                                    className="ka-input"
                                    name={k}
                                    type={k === 'email' ? 'email' : 'text'}
                                    required
                                    pattern=".*\S.*"
                                />
                            </label>
                        ))}
                        <button className="ka-btn primary">Add Customer</button>
                    </form>
                </Modal>
            )}
        </>
    );
}
