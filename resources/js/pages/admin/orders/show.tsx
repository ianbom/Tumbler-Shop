import { Link } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    Mail,
    Map,
    Pen,
    Trash2,
    User,
} from 'lucide-react';
import { useState } from 'react';
import { notify, useDemo } from '@/components/admin/demo';
import { Item, Menu, Modal } from '@/components/admin/shared';
import { orders } from '@/data/admin/orders';
import type { Order } from '@/data/admin/orders';
import { index, show } from '@/routes/admin/orders';
export default function OrderDetails({ id }: { id: string }) {
    return <Details key={id} id={id} />;
}
function Details({ id }: { id: string }) {
    const [rows, set] = useDemo('orders', orders);
    const [notes, save] = useDemo<Record<string, string>>(id, {
        Notes: 'No notes',
        'Contact Information': 'jdoe.mobbing@example.test',
        'Shipping address':
            'Jane Doe\n1226 University Drive\nMenlo Park CA 94025\nUnited States\n+16282679041',
        'Billing address': 'Same as shipping address',
    });
    const [comments, post] = useDemo<string[]>(id + 'timeline', []);
    const [editing, edit] = useState('');
    const n = rows.findIndex((r) => r.id === id),
        r = rows[n];

    if (!r) {
        return <Link href={index()}>Order unavailable. Back to orders</Link>;
    }

    const discount = r.amount ? 2 : 0;
    const total = (r.price * r.amount - discount).toFixed(2);
    function update(patch: Partial<Order>) {
        set(rows.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    }
    const badge = (s: string) => (
        <span className="rounded-full bg-emerald-50 px-2 text-xs font-medium text-emerald-800">
            {s}
        </span>
    );
    function heading(s: string) {
        return (
            <div className="ka-between">
                <h2>{s}</h2>
                <button
                    className="ka-icon"
                    aria-label={'Edit ' + s}
                    onClick={() => edit(s)}
                >
                    <Pen />
                </button>
            </div>
        );
    }

    return (
        <>
            <div className="ka-title">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <h1>Order ID: #{id}</h1>
                        {badge(r.payment)}
                        {badge(
                            r.status === 'Delivered' ? 'Fulfilled' : r.status,
                        )}
                    </div>
                    <p className="mt-1 text-muted-foreground">
                        {r.date} from Draft Orders
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        className="ka-btn"
                        onClick={() =>
                            update({
                                status: 'Pending',
                                amount: r.amount || 1,
                                payment: r.amount ? r.payment : 'Unpaid',
                            })
                        }
                    >
                        Restock
                    </button>
                    <button
                        className="ka-btn"
                        onClick={() => edit('Shipping address')}
                    >
                        <Pen />
                        Edit
                    </button>
                    <Menu trigger="More actions" className="ka-btn">
                        <button onClick={() => window.print()}>Print</button>
                        <button onClick={() => update({ status: 'Cancelled' })}>
                            Cancel order
                        </button>
                    </Menu>
                    {[-1, 1].map((i) =>
                        rows[n + i] ? (
                            <Link
                                key={i}
                                className="ka-btn"
                                aria-label={
                                    i < 0 ? 'Previous order' : 'Next order'
                                }
                                href={show(rows[n + i].id)}
                            >
                                {i < 0 ? <ChevronLeft /> : <ChevronRight />}
                            </Link>
                        ) : (
                            <button
                                key={i}
                                disabled
                                aria-label="End of list"
                                className="ka-btn"
                            >
                                {i < 0 ? <ChevronLeft /> : <ChevronRight />}
                            </button>
                        ),
                    )}
                </div>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
                <div className="min-w-0 space-y-4 lg:col-span-2">
                    <section className="ka-card overflow-hidden">
                        <div className="p-6">
                            <h2>
                                Order Items{' '}
                                {badge(
                                    r.status === 'Delivered'
                                        ? 'Fulfilled'
                                        : r.status,
                                )}
                            </h2>
                            <div className="ka-between mt-6">
                                <div className="flex items-center gap-4">
                                    <Item size={64} id={r.image} />
                                    <div>
                                        {r.product}
                                        <p className="mt-1 font-bold">
                                            ${r.price.toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                                <input
                                    className="ka-input w-20"
                                    type="number"
                                    min={r.amount ? 1 : 0}
                                    disabled={!r.amount}
                                    max={999}
                                    aria-label="Quantity"
                                    value={r.amount}
                                    onChange={(e) => {
                                        if (
                                            e.target.validity.valid &&
                                            +e.target.value
                                        ) {
                                            update({ amount: +e.target.value });
                                        }
                                    }}
                                />
                                <div className="flex items-center gap-4">
                                    ${(r.price * r.amount).toFixed(2)}
                                    <button
                                        className="ka-icon"
                                        aria-label="Remove item"
                                        disabled={!r.amount}
                                        onClick={() => edit('Remove item')}
                                    >
                                        <Trash2 />
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="ka-between border-t bg-muted/50 p-6">
                            <p className="text-muted-foreground">
                                Effortlessly manage your orders with our
                                intuitive Order List page.
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    className="ka-btn"
                                    onClick={() =>
                                        update({ status: 'Delivered' })
                                    }
                                >
                                    Fulfill item
                                </button>
                                <button
                                    disabled={!r.amount}
                                    className="ka-btn primary"
                                    onClick={() => edit('Shipping label')}
                                >
                                    Create shipping label
                                </button>
                            </div>
                        </div>
                    </section>
                    <section className="ka-card overflow-hidden">
                        <div className="space-y-3 p-6">
                            <h2 className="mb-6">
                                Order Summary {badge(r.payment)}
                            </h2>
                            {[
                                [
                                    'Subtotal',
                                    r.amount + ' item',
                                    '$' + (r.price * r.amount).toFixed(2),
                                ],
                                [
                                    'Discount',
                                    'New customer',
                                    '-$' + discount.toFixed(2),
                                ],
                                ['Shipping', 'Free shipping', '$0.00'],
                                ['Total', '', '$' + total],
                                [
                                    'Paid by customer',
                                    '',
                                    r.payment === 'Paid'
                                        ? '$' + total
                                        : '$0.00',
                                ],
                            ].map(([k, v, f]) => (
                                <p
                                    key={k}
                                    className={
                                        'flex gap-3 ' +
                                        (k === 'Total'
                                            ? 'border-t pt-3 text-base font-bold'
                                            : '')
                                    }
                                >
                                    <span className="min-w-24">{k}</span>
                                    {v}
                                    <span className="ml-auto">{f}</span>
                                </p>
                            ))}
                        </div>
                        <div className="ka-between border-t bg-muted/50 p-6">
                            <span className="text-muted-foreground">
                                Review your order at a glance on the Order
                                Summary page.
                            </span>
                            <div className="flex gap-2">
                                <button
                                    className="ka-btn"
                                    onClick={() => notify('Invoice simulated')}
                                >
                                    Send invoice
                                </button>
                                <button
                                    disabled={!r.amount}
                                    className="ka-btn primary"
                                    onClick={() => {
                                        update({ payment: 'Paid' });
                                        notify('Demo payment collected');
                                    }}
                                >
                                    Collect payment
                                </button>
                            </div>
                        </div>
                    </section>
                    <section className="ka-card space-y-4 p-6">
                        <h2>Timeline</h2>
                        <p>JS John Smith</p>
                        {comments.map((c, i) => (
                            <p key={i}>{c}</p>
                        ))}
                        <textarea
                            className="ka-input h-24 w-full p-3"
                            placeholder="Leave a comment…"
                            aria-label="Leave a comment"
                            onKeyDown={(e) => {
                                if (
                                    e.key === 'Enter' &&
                                    !e.shiftKey &&
                                    e.currentTarget.value.trim()
                                ) {
                                    e.preventDefault();
                                    post([...comments, e.currentTarget.value]);
                                    e.currentTarget.value = '';
                                }
                            }}
                        />
                    </section>
                </div>
                <div className="min-w-0 space-y-4">
                    <section className="ka-card p-6">
                        {heading('Notes')}
                        <p className="mt-8 text-muted-foreground">
                            {notes.Notes}
                        </p>
                    </section>
                    <section className="ka-card space-y-3 p-6">
                        <h2>Customers</h2>
                        <p>
                            <User size={16} className="inline" /> Jane Doe
                        </p>
                        <p>No orders</p>
                        <p className="text-muted-foreground">
                            Customer is tax-exempt
                        </p>
                    </section>
                    <section className="ka-card divide-y px-6">
                        {Object.keys(notes)
                            .slice(1)
                            .map((k) => (
                                <div key={k} className="py-4">
                                    {heading(k)}
                                    <p className="mt-2 break-words whitespace-pre-line text-muted-foreground">
                                        {k === 'Contact Information' && (
                                            <Mail
                                                size={16}
                                                className="inline"
                                            />
                                        )}{' '}
                                        {notes[k]}
                                    </p>
                                    {k === 'Shipping address' && (
                                        <a
                                            className="ka-btn mt-2"
                                            href={
                                                'https://maps.google.com/?q=' +
                                                encodeURIComponent(notes[k])
                                            }
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <Map />
                                            View Map
                                        </a>
                                    )}
                                </div>
                            ))}
                    </section>
                    <section className="ka-card space-y-5 p-6">
                        <h2>Conversion summary</h2>
                        <p>
                            There aren't any conversion details available for
                            this order.
                        </p>
                        <details>
                            <summary>Learn more</summary>Conversion details
                            require a tracked visit.
                        </details>
                    </section>
                    <section className="ka-card space-y-4 p-6">
                        <h2>Fraud analysis</h2>
                        <p>◉ Low ◉ Medium High</p>
                        <p>Recommendation: Fulfill order</p>
                        <p className="text-muted-foreground">
                            There is a low chance that you will receive a
                            chargeback on this order.
                        </p>
                    </section>
                </div>
            </div>
            {editing && (
                <Modal title={editing} close={() => edit('')}>
                    {editing === 'Shipping label' ? (
                        <pre>{notes['Shipping address']}</pre>
                    ) : editing === 'Remove item' ? (
                        <button
                            className="ka-btn primary"
                            onClick={() => {
                                update({
                                    status: 'Cancelled',
                                    amount: 0,
                                    payment: 'Voided',
                                });
                                edit('');
                            }}
                        >
                            Remove and cancel order
                        </button>
                    ) : (
                        <form
                            className="grid gap-4"
                            onSubmit={(e) => {
                                e.preventDefault();
                                save({
                                    ...notes,
                                    [editing]: String(
                                        new FormData(e.currentTarget).get(
                                            'value',
                                        ),
                                    ),
                                });
                                edit('');
                            }}
                        >
                            <textarea
                                name="value"
                                aria-label={editing}
                                defaultValue={notes[editing]}
                                className="ka-input h-36 p-4"
                            />
                            <button className="ka-btn primary">Save</button>
                        </form>
                    )}
                </Modal>
            )}
        </>
    );
}
