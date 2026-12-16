import { title } from '@/components/admin/shared';

const colors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-900',
    pending_payment: 'bg-amber-100 text-amber-900',
    paid: 'bg-emerald-100 text-emerald-800',
    processing: 'bg-orange-100 text-orange-800',
    ready_to_ship: 'bg-indigo-100 text-indigo-800',
    shipment_created: 'bg-violet-100 text-violet-800',
    shipped: 'bg-blue-100 text-blue-800',
    delivered: 'bg-teal-100 text-teal-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-rose-100 text-rose-800',
    payment_failed: 'bg-red-100 text-red-900',
    failed: 'bg-red-100 text-red-900',
    payment_expired: 'bg-stone-200 text-stone-800',
    expired: 'bg-stone-200 text-stone-800',
    shipment_problem: 'bg-red-100 text-red-700',
    problem: 'bg-red-100 text-red-700',
    shipment_failed: 'bg-red-200 text-red-900',
    lost: 'bg-rose-200 text-rose-950',
    returned: 'bg-fuchsia-100 text-fuchsia-800',
    refunded: 'bg-purple-100 text-purple-800',
    partially_refunded: 'bg-pink-100 text-pink-800',
    not_created: 'bg-slate-100 text-slate-700',
    creating: 'bg-orange-100 text-orange-800',
    confirmed: 'bg-sky-100 text-sky-800',
    allocated: 'bg-indigo-100 text-indigo-800',
    picked: 'bg-blue-100 text-blue-800',
    in_transit: 'bg-cyan-100 text-cyan-800',
};

export function OrderBadge({ status }: { status: string }) {
    const key = status.toLowerCase().replaceAll(' ', '_');

    return (
        <span
            className={
                'inline-block rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ' +
                (colors[key] ?? 'bg-muted text-primary')
            }
        >
            {title(key)}
        </span>
    );
}
