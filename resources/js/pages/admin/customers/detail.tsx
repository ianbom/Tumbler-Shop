import { Link } from '@inertiajs/react';
import { Upload, User, X } from 'lucide-react';
import { useState } from 'react';
import CustomerForm from '@/components/admin/customer-form';
import { money, Tabs } from '@/components/admin/shared';
import type { Customer } from '@/data/admin/customers';
import { index } from '@/routes/admin/customers';
import { show } from '@/routes/admin/orders';
const tabs = ['Overview', 'Orders', 'Addresses', 'Wishlist', 'Activity'];
type Detail = Customer & {
    email: string;
    google_linked: boolean;
    registered_at: string;
    paid_orders: number;
    orders: {
        id: number;
        order_number: string;
        created_at: string;
        grand_total: string;
        payment_status: string;
        order_status: string;
    }[];
    addresses: {
        id: number;
        label: string;
        recipient_name: string;
        recipient_phone: string;
        province: string;
        city: string;
        district: string;
        postal_code: string;
        full_address: string;
        is_default: boolean;
    }[];
    wishlists: {
        id: number;
        product_name: string | null;
        product_image: string | null;
        created_at: string;
    }[];
    notifications: { id: number; title: string; created_at: string }[];
};
export default function CustomerDetails({ customer: r }: { customer: Detail }) {
    const [tab, select] = useState('Overview');
    const [editing, edit] = useState(false);
    const info = [
        ['Email', r.email],
        ['Phone No.', r.phone ?? '—'],
        ['Last Order', r.last ?? '—'],
        ['Addresses', r.addresses.length],
        ['Wishlist', r.wishlists.length],
    ];
    const history = (
        <div className="ka-card space-y-4 p-6">
            <h2 className="text-lg font-normal">Recent Orders</h2>
            {!r.orders.length && <p>No orders yet</p>}
            {r.orders.slice(0, tab === 'Overview' ? 4 : 20).map((o) => (
                <div className="ka-between border-t py-3" key={o.id}>
                    <div className="min-w-0 font-medium break-words">
                        #{o.order_number}
                        <p className="text-xs text-muted-foreground">
                            {o.created_at} ·{' '}
                            {o.order_status.replaceAll('_', ' ')} ·{' '}
                            {o.payment_status}
                        </p>
                    </div>
                    {money(o.grand_total)}
                    <Link className="ka-btn" href={show(o.id)}>
                        View order
                    </Link>
                </div>
            ))}
        </div>
    );
    const addresses = (
        <section className="ka-card space-y-4 p-6">
            <h2 className="text-lg font-normal">Addresses</h2>
            {!r.addresses.length && <p>No addresses yet</p>}
            {r.addresses.map((a) => (
                <div
                    className="space-y-2 rounded-2xl border p-5 break-words"
                    key={a.id}
                >
                    <strong>
                        {a.label}
                        {a.is_default ? ' · Default' : ''}
                    </strong>
                    <p>
                        {a.recipient_name} · {a.recipient_phone}
                    </p>
                    <p>
                        {[
                            a.full_address,
                            a.district,
                            a.city,
                            a.province,
                            a.postal_code,
                        ]
                            .filter(Boolean)
                            .join(', ')}
                    </p>
                </div>
            ))}
        </section>
    );

    return (
        <>
            <div className="ka-title">
                <h2 className="text-xl font-normal">Customer Details</h2>
                <Link href={index()} className="ka-icon" aria-label="Close">
                    <X />
                </Link>
            </div>
            <div className="ka-title">
                <div>
                    <h1 className="text-3xl">
                        {r.name}{' '}
                        <span
                            className={
                                'rounded-full px-2 text-xs font-medium tracking-normal ' +
                                (r.active
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-muted text-muted-foreground')
                            }
                        >
                            {r.active ? 'Active' : 'Inactive'}
                        </span>
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        Customer ID: <span className="font-medium">{r.id}</span>{' '}
                        · Joined{' '}
                        <span className="font-medium">{r.registered_at}</span>
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Link
                        className="ka-btn border-none shadow-none"
                        href={index()}
                    >
                        Close
                    </Link>
                    <a
                        className="ka-btn"
                        href={
                            'mailto:' +
                            encodeURIComponent(r.email).replace('%40', '@')
                        }
                    >
                        Send Email
                    </a>
                    <button
                        className="ka-btn primary"
                        onClick={() => edit(true)}
                    >
                        Edit
                    </button>
                </div>
            </div>
            <div className="grid items-start gap-4 lg:grid-cols-[minmax(260px,28%)_minmax(0,1fr)]">
                <aside className="ka-card p-6">
                    <div className="relative mb-4 grid aspect-square place-items-center rounded-3xl bg-muted">
                        {r.avatar_url ? (
                            <img
                                alt={r.name}
                                src={r.avatar_url}
                                className="absolute size-full rounded-3xl object-cover"
                            />
                        ) : (
                            <User size={62} className="opacity-25" />
                        )}

                        <button
                            className="ka-btn absolute right-3 bottom-3"
                            onClick={() => edit(true)}
                        >
                            <Upload />
                            Upload
                        </button>
                    </div>
                    {info.map(([k, v]) => (
                        <p
                            key={k}
                            className="ka-between border-b py-3 last:border-0"
                        >
                            <span className="text-muted-foreground">{k}</span>
                            <span className="font-medium break-all">{v}</span>
                        </p>
                    ))}
                </aside>
                <div className="min-w-0 space-y-6">
                    <div className="flex">
                        <Tabs items={tabs} value={tab} onChange={select} />
                    </div>
                    {tab === 'Overview' ? (
                        <>
                            <div className="ka-card grid divide-x sm:grid-cols-2 xl:grid-cols-4">
                                {[
                                    'Total Orders',
                                    'Cumulative Spend',
                                    'Avg. Order Value (AOV)',

                                    'Paid Orders',
                                ].map((k, i) => (
                                    <div className="space-y-2 p-5" key={k}>
                                        <p className="text-2xl break-words">
                                            {
                                                [
                                                    r.orders_count,
                                                    money(r.spent),
                                                    money(
                                                        r.paid_orders
                                                            ? r.spent /
                                                                  r.paid_orders
                                                            : 0,
                                                    ),
                                                    r.paid_orders,
                                                ][i]
                                            }
                                        </p>
                                        <p className="text-muted-foreground">
                                            {k}
                                        </p>
                                    </div>
                                ))}
                            </div>
                            <div className="grid items-start gap-4 xl:grid-cols-2">
                                {history}
                                {addresses}
                            </div>
                        </>
                    ) : tab === 'Orders' ? (
                        history
                    ) : tab === 'Addresses' ? (
                        addresses
                    ) : (
                        <section className="ka-card space-y-5 p-6">
                            <h2>{tab}</h2>
                            {tab === 'Wishlist'
                                ? r.wishlists.length
                                    ? r.wishlists.map((w) => (
                                          <div
                                              key={w.id}
                                              className="flex items-center gap-3"
                                          >
                                              {w.product_image && (
                                                  <img
                                                      src={w.product_image}
                                                      alt=""
                                                      className="size-10 rounded-lg object-cover"
                                                  />
                                              )}
                                              {w.product_name ??
                                                  'Unavailable product'}{' '}
                                              · {w.created_at}
                                          </div>
                                      ))
                                    : 'Wishlist is empty'
                                : r.notifications.length
                                  ? r.notifications.map((n) => (
                                        <p key={n.id}>
                                            {n.created_at} · {n.title}
                                        </p>
                                    ))
                                  : 'No notifications yet'}
                        </section>
                    )}
                </div>
            </div>
            {editing && <CustomerForm customer={r} close={() => edit(false)} />}
        </>
    );
}
