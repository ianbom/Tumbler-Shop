import { Link, usePage } from '@inertiajs/react';
import { ShoppingCart, Upload, User, X } from 'lucide-react';
import { useState } from 'react';
import { notify, useDemo } from '@/components/admin/demo';
import { Item, Modal, Stars, Tabs } from '@/components/admin/shared';
import { customers } from '@/data/admin/customers';
import { index } from '@/routes/admin/customers';
import { show } from '@/routes/admin/orders';
const tabs = [
    'Overview',
    'Orders',
    'Invoices',
    'Billing Details',
    'Reviews',
    'Activity',
];
export default function Detail() {
    const [rows, set] = useDemo('customers', customers);
    const id = Number(
        new URL(usePage().url, 'https://localhost').searchParams.get('id') ??
            10,
    );
    const [tab, select] = useState('Overview'),
        [modal, open] = useState('');
    const [photo, upload] = useDemo('photo' + id, '');
    const r = rows.find((x) => x.id === id);

    if (!r) {
        return (
            <Link href={index()}>Customer unavailable. Back to customers</Link>
        );
    }

    const info = [
        ['Company', 'HorizonTech'],
        ['Email', r.email],
        ['Phone No.', r.phone],
        ['Country', 'Netherlands'],
        ['Time Zone', 'CET, Amsterdam'],
    ];
    const history = (
        <div className="ka-card space-y-4 p-6">
            <h2>Recent Orders</h2>
            <div className="space-y-4 rounded-2xl border p-4">
                <div className="flex items-center gap-4">
                    <ShoppingCart />
                    <span className="text-2xl">$472.59</span>
                    <span className="text-xs text-emerald-700">
                        ↗ 14.73% vs AOV
                    </span>
                </div>
                <div className="flex h-2 gap-1">
                    <div className="w-3/5 rounded bg-primary" />
                    <div className="w-1/4 rounded bg-[#9d6c78]" />
                    <div className="grow rounded bg-muted" />
                </div>
                <div className="ka-between text-xs">
                    $259.03 <span>$125.00</span>
                    <span>$72.56</span>
                </div>
                {[
                    'Air Max 270 React',
                    'Trail Runner 22',
                    'Urban Flex Knit Low',
                ].map((name, i) => (
                    <div
                        key={name}
                        className="flex flex-wrap items-center gap-3 border-t pt-4"
                    >
                        <Item id={3} size={48} />
                        <div className="flex-1">
                            {name}
                            <p className="text-xs text-muted-foreground">
                                SKU: WM-84{i + 1}
                            </p>
                        </div>
                        <Link
                            className="ka-btn"
                            href={show('ORD000' + (i + 1))}
                        >
                            View item
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <>
            <div className="ka-title">
                <h2 className="text-xl">Customer Details</h2>
                <Link href={index()} className="ka-icon" aria-label="Close">
                    <X />
                </Link>
            </div>
            <div className="ka-title">
                <div>
                    <h1 className="text-3xl">
                        {r.name}{' '}
                        <span className="rounded-full bg-emerald-50 px-2 text-sm text-emerald-700">
                            {r.active ? 'Active' : 'Inactive'}
                        </span>
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        Customer ID: 5839{id}-XT · Joined 16 Jan, 2022 · Last
                        Visit 2 days ago
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link
                        className="ka-btn border-none shadow-none"
                        href={index()}
                    >
                        Close
                    </Link>
                    {['Send Email', 'Edit'].map((t) => (
                        <button
                            className={
                                'ka-btn ' + (t === 'Edit' ? 'primary' : '')
                            }
                            key={t}
                            onClick={() => open(t)}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>
            <div className="grid items-start gap-4 lg:grid-cols-[minmax(260px,28%)_minmax(0,1fr)]">
                <aside className="ka-card p-6">
                    <div className="relative mb-4 grid aspect-square place-items-center rounded-3xl bg-muted">
                        {photo ? (
                            <img
                                alt={r.name}
                                src={photo}
                                className="absolute size-full rounded-3xl object-cover"
                            />
                        ) : (
                            <User size={62} className="opacity-25" />
                        )}
                        <label className="ka-btn absolute right-3 bottom-3 cursor-pointer">
                            <Upload />
                            Upload
                            <input
                                className="sr-only"
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                    const f = e.target.files?.[0];

                                    if (!f) {
                                        return;
                                    }

                                    if (
                                        !f.type.startsWith('image/') ||
                                        f.size > 5000000
                                    ) {
                                        notify('Choose an image under 5 MB');

                                        return;
                                    }

                                    const reader = new FileReader();
                                    reader.onload = () =>
                                        upload(String(reader.result));
                                    reader.readAsDataURL(f);
                                }}
                            />
                        </label>
                    </div>
                    {info.map(([k, v]) => (
                        <p
                            key={k}
                            className="ka-between border-b py-3 last:border-0"
                        >
                            <span className="text-muted-foreground">{k}</span>
                            <span className="break-all">{v}</span>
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
                                    'Account Balance',
                                ].map((k, i) => (
                                    <div className="space-y-2 p-5" key={k}>
                                        <p className="text-3xl">
                                            {
                                                [
                                                    r.orders.toLocaleString(
                                                        'en-US',
                                                    ),
                                                    '$89,378.02',
                                                    '$68.50',
                                                    '$2,345.94',
                                                ][i]
                                            }
                                        </p>
                                        <p className="text-muted-foreground">
                                            {k}
                                        </p>
                                        <p className="mt-5 text-xs">
                                            <span
                                                className={
                                                    i === 2
                                                        ? 'text-primary'
                                                        : 'text-emerald-700'
                                                }
                                            >
                                                {
                                                    [
                                                        '↗ 23.08%',
                                                        '↗ 3.82%',
                                                        '↘ 19.09%',
                                                        '↗ 104%',
                                                    ][i]
                                                }
                                            </span>
                                            {
                                                [
                                                    'Annual',
                                                    'Monthly',
                                                    'Weekly',
                                                    'Daily',
                                                ][i]
                                            }{' '}
                                            trend
                                        </p>
                                    </div>
                                ))}
                            </div>
                            <div className="grid items-start gap-4 xl:grid-cols-2">
                                {history}
                                <section className="ka-card space-y-4 p-6">
                                    <h2>Loyalty Tier</h2>
                                    <div className="space-y-6 rounded-2xl border p-5">
                                        <div className="ka-between">
                                            <span className="text-2xl">
                                                ✦ Gold
                                            </span>{' '}
                                            Level 4
                                            <button
                                                className="ka-btn"
                                                onClick={() =>
                                                    select('Reviews')
                                                }
                                            >
                                                Review
                                            </button>
                                        </div>
                                        <div className="h-2 rounded-full bg-linear-to-r from-fuchsia-500 via-blue-400 to-orange-400" />
                                        <div className="ka-between text-xs">
                                            Lite Plus Prime Gold VIP
                                        </div>
                                        {[
                                            'Current Points',
                                            'Next Tier Goal',
                                            'Progress Percentage',
                                        ].map((k, i) => (
                                            <p
                                                className="ka-between border-t pt-4"
                                                key={k}
                                            >
                                                {k}
                                                <strong>
                                                    {
                                                        [
                                                            '4,250',
                                                            '4,250 / 5,000',
                                                            '83%',
                                                        ][i]
                                                    }
                                                </strong>
                                            </p>
                                        ))}
                                    </div>
                                </section>
                            </div>
                        </>
                    ) : tab === 'Orders' ? (
                        history
                    ) : (
                        <section className="ka-card space-y-5 p-6">
                            <h2>{tab}</h2>
                            {tab === 'Invoices' ? (
                                <Link href={show('ORD0001')}>
                                    Invoice #ORD0001 · $472.59
                                </Link>
                            ) : tab === 'Billing Details' ? (
                                info.map(([k, v]) => (
                                    <p key={k}>
                                        {k} {v}
                                    </p>
                                ))
                            ) : tab === 'Reviews' ? (
                                <p>
                                    <Stars /> Great quality and fast shipping.
                                </p>
                            ) : (
                                <p>
                                    Last visit 2 days ago · Joined 16 Jan, 2022
                                </p>
                            )}
                        </section>
                    )}
                </div>
            </div>
            {modal && (
                <Modal close={() => open('')} title={modal}>
                    <form
                        className="grid gap-4"
                        onSubmit={(e) => {
                            e.preventDefault();
                            const values = new FormData(e.currentTarget);

                            if (modal === 'Edit') {
                                set(
                                    rows.map((x) =>
                                        x.id === id
                                            ? {
                                                  ...x,
                                                  name: String(
                                                      values.get('name'),
                                                  ),
                                                  email: String(
                                                      values.get('email'),
                                                  ),
                                                  phone: String(
                                                      values.get('phone'),
                                                  ),
                                              }
                                            : x,
                                    ),
                                );
                            } else {
                                notify('Demo email queued');
                            }

                            open('');
                        }}
                    >
                        {modal === 'Edit' ? (
                            (['name', 'email', 'phone'] as const).map((k) => (
                                <label
                                    key={k}
                                    className="grid gap-2 capitalize"
                                >
                                    {k}
                                    <input
                                        name={k}
                                        required
                                        type={k === 'email' ? 'email' : 'text'}
                                        defaultValue={r[k]}
                                        className="ka-input"
                                    />
                                </label>
                            ))
                        ) : (
                            <textarea
                                aria-label="Message"
                                required
                                className="ka-input h-32 p-3"
                            />
                        )}
                        <button className="ka-btn primary">
                            {modal === 'Edit' ? 'Save' : 'Send'}
                        </button>
                    </form>
                </Modal>
            )}
        </>
    );
}
