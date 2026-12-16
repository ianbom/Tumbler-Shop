export type OrderRow = {
    key: number;
    id: string;
    product: string;
    image: string | null;
    date: string;
    price: number;
    amount: number;
    status: string;
};

export type TimelineOrder = {
    order_status: string;
    payment_status: string;
    shipping_status: string;
    paid_at: string | null;
    shipped_at: string | null;
    delivered_at: string | null;
    completed_at: string | null;
    cancelled_at: string | null;
    shipment_cancelled_at: string | null;
    status_history: {
        id: number;
        status: string | null;
        created_at: string;
        reason: string | null;
    }[];
    trackings: { status: string; happened_at: string | null }[];
};

export function orderTimeline(order: TimelineOrder) {
    const cancelled = ['cancelled', 'canceled'];
    const orderCancelled = cancelled.includes(order.order_status);
    const shipmentCancelled = cancelled.includes(order.shipping_status);
    const cancellation = orderCancelled
        ? 'Order'
        : shipmentCancelled
          ? 'Shipment'
          : null;
    const history = order.status_history.toReversed();
    const tracking = order.trackings.toReversed();
    const cancelledAt = orderCancelled
        ? (order.cancelled_at ??
          history.find((h) => cancelled.includes(h.status ?? ''))?.created_at)
        : (order.shipment_cancelled_at ??
          tracking.find((t) => cancelled.includes(t.status))?.happened_at);
    const valid = (time: string | null) =>
        !cancellation ||
        !cancelledAt ||
        !time ||
        Date.parse(time) <= Date.parse(cancelledAt);
    const stages = [
        ['paid'],
        [
            'processing',
            'ready_to_ship',
            'shipment_created',
            'creating',
            'confirmed',
            'allocated',
        ],
        ['shipped', 'picked', 'in_transit'],
        ['delivered'],
        ['completed'],
    ];
    const dates = [
        order.paid_at,
        null,
        order.shipped_at,
        order.delivered_at,
        order.completed_at,
    ];
    let current = -1;
    const times = stages.map((statuses, i) => {
        const log = history.find(
            (h) => statuses.includes(h.status ?? '') && valid(h.created_at),
        );
        const event = tracking.find(
            (t) => statuses.includes(t.status) && valid(t.happened_at),
        );
        const time =
            dates[i] && valid(dates[i])
                ? dates[i]
                : (log?.created_at ?? event?.happened_at);

        if (
            time ||
            event ||
            statuses.includes(order.order_status) ||
            statuses.includes(order.shipping_status) ||
            (i === 0 && order.payment_status === 'paid') ||
            (i === 1 && shipmentCancelled)
        ) {
            current = i;
        }

        return time;
    });

    return { current, times, cancellation, cancelledAt };
}
