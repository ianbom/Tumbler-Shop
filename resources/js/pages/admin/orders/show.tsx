import { Link } from '@inertiajs/react';
import {
    Check,
    CircleX,
    CreditCard,
    Package,
    PackageCheck,
    Truck,
    X,
    ChevronLeft,
    ChevronRight,
    Mail,
    Map,
    Phone,
    User,
} from 'lucide-react';
import { OrderBadge } from '@/components/admin/order-badge';
import { money } from '@/components/admin/shared';
import { orderTimeline } from '@/data/admin/orders';
import type { TimelineOrder } from '@/data/admin/orders';
import { index, show } from '@/routes/admin/orders';

type Order = TimelineOrder & {
    order_number: string;
    created_at: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    notes: string | null;
    subtotal: string;
    discount_amount: string;
    shipping_cost: string;
    service_fee: string;
    grand_total: string;
    voucher_code: string | null;
    items: {
        id: number;
        product_name: string;
        product_image_url: string | null;
        color_name: string | null;
        size: string | null;
        quantity: number;
        price: string;
        subtotal: string;
    }[];
    address: {
        recipient_name: string;
        recipient_phone: string;
        full_address: string;
        district: string;
        city: string;
        province: string;
        postal_code: string;
    } | null;
    shipping_issue: { description: string } | null;
    courier: string | null;
    waybill_id: string | null;
};
const label = (s: string) => s.replaceAll('_', ' ');
const orderDate = (value: string) =>
    new Date(value).toLocaleDateString('en-GB', { dateStyle: 'long' });
const date = (s: string) => new Date(s).toLocaleString('id-ID');
export default function OrderDetails({
    order: r,
    previous,
    next,
}: {
    order: Order;
    previous: number | null;
    next: number | null;
}) {
    const address = r.address;
    const destination = address
        ? [
              address.full_address,
              address.district,
              address.city,
              address.province,
              address.postal_code,
          ]
              .filter(Boolean)
              .join(', ')
        : '';

    return (
        <>
            <div className="ka-title">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <h1>Order ID: #{r.order_number}</h1>
                        <OrderBadge status={r.order_status} />
                    </div>
                    <p className="mt-1 text-muted-foreground">
                        {orderDate(r.created_at)}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Link className="ka-btn" href={index()}>
                        Orders
                    </Link>
                    {[previous, next].map((id, i) =>
                        id ? (
                            <Link
                                key={id}
                                className="ka-btn"
                                aria-label={i ? 'Next order' : 'Previous order'}
                                href={show(id)}
                            >
                                {i ? <ChevronRight /> : <ChevronLeft />}
                            </Link>
                        ) : (
                            <button
                                key={-i}
                                disabled
                                className="ka-btn"
                                aria-label="End of list"
                            >
                                {i ? <ChevronRight /> : <ChevronLeft />}
                            </button>
                        ),
                    )}
                </div>
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
                <div className="min-w-0 space-y-4 lg:col-span-2">
                    <section className="ka-card overflow-hidden">
                        <div className="p-6">
                            <h2>Order Items</h2>
                            {r.items.map((item) => (
                                <div key={item.id} className="ka-between mt-6">
                                    <div className="flex items-center gap-4">
                                        {item.product_image_url && (
                                            <img
                                                className="size-16 shrink-0 rounded-xl object-cover"
                                                alt=""
                                                src={item.product_image_url}
                                            />
                                        )}
                                        <div>
                                            <p className="font-medium">
                                                {item.product_name}
                                            </p>
                                            <p className="text-muted-foreground">
                                                {[item.color_name, item.size]
                                                    .filter(Boolean)
                                                    .join(' · ')}
                                            </p>
                                            {money(item.price)}
                                        </div>
                                    </div>
                                    <span>× {item.quantity}</span>
                                    <strong>{money(item.subtotal)}</strong>
                                </div>
                            ))}
                        </div>
                        <div className="ka-between border-t bg-muted/50 p-6 capitalize">
                            <span>{label(r.shipping_status)}</span>{' '}
                            {[r.courier, r.waybill_id]
                                .filter(Boolean)
                                .join(' · ')}
                        </div>
                    </section>
                    <section className="ka-card overflow-hidden">
                        <div className="space-y-4 p-6">
                            <h2>Order Summary</h2>
                            {[
                                [
                                    'Subtotal',
                                    r.items.reduce(
                                        (sum, i) => sum + i.quantity,
                                        0,
                                    ) + ' items',
                                    money(r.subtotal),
                                ],
                                [
                                    'Discount',
                                    r.voucher_code,
                                    money(-Number(r.discount_amount)),
                                ],
                                ['Shipping', '', money(r.shipping_cost)],
                                ['Service fee', '', money(r.service_fee)],
                                ['Total', '', money(r.grand_total)],
                            ].map(([k, v, f]) => (
                                <p
                                    key={k}
                                    className={
                                        'flex gap-3 ' +
                                        (k === 'Total'
                                            ? 'border-t pt-3 text-base font-semibold'
                                            : '')
                                    }
                                >
                                    <span className="min-w-24">{k}</span>
                                    {v}
                                    <span
                                        className={
                                            k === 'Discount'
                                                ? 'ml-auto font-medium text-red-600'
                                                : k === 'Total'
                                                  ? 'ml-auto'
                                                  : 'ml-auto font-medium'
                                        }
                                    >
                                        {f}
                                    </span>
                                </p>
                            ))}
                        </div>
                    </section>
                    <OrderTimeline order={r} />
                </div>
                <div className="min-w-0 space-y-4 break-words">
                    <section className="ka-card p-6">
                        <h2>Notes</h2>
                        <p className="mt-3 whitespace-pre-line">
                            {r.notes || 'No notes'}
                        </p>
                    </section>
                    <section className="ka-card space-y-3 p-6">
                        <h2>Customers</h2>
                        <p>
                            <User size={16} className="inline" />{' '}
                            {r.customer_name}
                        </p>
                    </section>
                    <section className="ka-card divide-y px-6">
                        <div className="space-y-2 py-6">
                            <h2>Contact Information</h2>
                            <p>
                                <Mail size={16} className="inline" />{' '}
                                {r.customer_email}
                            </p>
                            <p>
                                <Phone
                                    size={16}
                                    className="inline"
                                    aria-hidden
                                />{' '}
                                {r.customer_phone}
                            </p>
                        </div>
                        <div className="space-y-2 py-6">
                            <h2>Shipping address</h2>
                            {address ? (
                                <>
                                    <p>
                                        {address.recipient_name} ·{' '}
                                        {address.recipient_phone}
                                    </p>
                                    <p>{destination}</p>
                                    <a
                                        className="ka-btn mt-2"
                                        href={
                                            'https://maps.google.com/?q=' +
                                            encodeURIComponent(destination)
                                        }
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <Map />
                                        View Map
                                    </a>
                                </>
                            ) : (
                                '—'
                            )}
                        </div>
                    </section>
                    {r.shipping_issue && (
                        <section className="ka-card space-y-4 p-6">
                            <h2>Shipping issue</h2>
                            <p>{r.shipping_issue.description}</p>
                        </section>
                    )}
                </div>
            </div>
        </>
    );
}

const stages = [
    ['Paid', CreditCard],
    ['Process', Package],
    ['Shipped', Truck],
    ['Delivered', PackageCheck],
    ['Completed', Check],
] as const;

function OrderTimeline({ order }: { order: Order }) {
    const { current, times, cancellation, cancelledAt } = orderTimeline(order);
    const stop = cancellation ? Math.max(0, current) : -1;
    const reasons = order.status_history.filter((h) => h.reason);

    return (
        <section className="ka-card min-w-0 space-y-5 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2>Timeline</h2>
                <span className="text-xs text-muted-foreground">
                    {orderDate(order.created_at)}
                </span>
            </div>
            <div className="@container overflow-x-auto py-1">
                <ol aria-label="Order progress" className="flex min-w-[310px]">
                    {stages.map(([name, Icon], i) => {
                        const stopped = i === stop;
                        const reached = i <= current;
                        const time = times[i];

                        return (
                            <li
                                key={name}
                                aria-current={
                                    i === (cancellation ? stop : current)
                                        ? 'step'
                                        : undefined
                                }
                                className="relative flex min-w-0 flex-1 flex-col items-center gap-2 text-center"
                            >
                                {i > 0 && (
                                    <span
                                        aria-hidden
                                        className={
                                            'absolute top-4 right-1/2 h-0.5 w-full @md:top-5 ' +
                                            (reached
                                                ? 'bg-primary'
                                                : 'bg-border')
                                        }
                                    />
                                )}
                                <span
                                    className={
                                        'relative z-10 grid size-8 place-items-center rounded-full ring-4 ring-background @md:size-10 ' +
                                        (stopped
                                            ? 'bg-red-600 text-white'
                                            : reached
                                              ? 'bg-primary text-primary-foreground'
                                              : 'bg-muted text-muted-foreground')
                                    }
                                >
                                    {stopped ? (
                                        <X size={20} />
                                    ) : (
                                        <Icon size={18} />
                                    )}
                                </span>
                                <span
                                    className={
                                        'text-[11px] font-medium @md:text-sm ' +
                                        (stopped
                                            ? 'text-red-700'
                                            : reached
                                              ? ''
                                              : 'text-muted-foreground')
                                    }
                                >
                                    {name}
                                    <span className="sr-only">
                                        {stopped
                                            ? ' cancelled'
                                            : reached
                                              ? ' reached'
                                              : ' pending'}
                                    </span>
                                </span>
                                {time && (
                                    <time
                                        dateTime={time}
                                        className="text-xs leading-4 text-muted-foreground"
                                    >
                                        {new Date(time).toLocaleDateString(
                                            'en-GB',
                                            { day: 'numeric', month: 'short' },
                                        )}
                                        <br />
                                        {new Date(time).toLocaleTimeString(
                                            'en-GB',
                                            {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            },
                                        )}
                                    </time>
                                )}
                            </li>
                        );
                    })}
                </ol>
            </div>
            {cancellation && (
                <div className="flex items-center gap-3 rounded-2xl bg-red-50 px-4 py-3 text-red-800">
                    <CircleX className="size-5 shrink-0" />
                    <div>
                        <p className="font-medium">
                            {cancellation} cancelled{' '}
                            {current < 0
                                ? 'before payment'
                                : [
                                      'after payment',
                                      'during processing',
                                      'in transit',
                                      'after delivery',
                                      'after completion',
                                  ][current]}
                        </p>
                        {cancelledAt && (
                            <time className="text-xs" dateTime={cancelledAt}>
                                {date(cancelledAt)}
                            </time>
                        )}
                    </div>
                </div>
            )}
            {reasons.map((h) => (
                <p
                    key={h.id}
                    className="text-sm break-words text-muted-foreground"
                >
                    {date(h.created_at)} · {label(h.status ?? '')} · {h.reason}
                </p>
            ))}
        </section>
    );
}
