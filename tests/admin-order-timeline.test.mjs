import assert from 'node:assert/strict';
import { orderTimeline } from '../resources/js/data/admin/orders.ts';

const base = {
    order_status: 'cancelled',
    payment_status: 'pending',
    shipping_status: 'not_created',
    status_history: [],
    trackings: [],
};
const paid = { ...base, payment_status: 'paid' };
assert.equal(orderTimeline(base).current, -1);
assert.equal(orderTimeline(paid).current, 0);
assert.equal(
    orderTimeline({
        ...paid,
        status_history: [{ status: 'ready_to_ship', created_at: '2026-12-11' }],
    }).current,
    1,
);
const shipment = {
    ...paid,
    order_status: 'shipment_problem',
    shipping_status: 'cancelled',
    shipment_cancelled_at: '2026-12-14',
};
assert.equal(orderTimeline(shipment).current, 1);
const transit = orderTimeline({
    ...shipment,
    trackings: [{ status: 'picked', happened_at: '2026-12-13' }],
    delivered_at: '2026-12-15',
});
assert.equal(transit.current, 2);
assert.equal(transit.cancellation, 'Shipment');
assert.equal(transit.times[3], undefined);
assert.equal(orderTimeline({ ...paid, delivered_at: '2026-12-13' }).current, 3);
const completed = orderTimeline({
    ...paid,
    order_status: 'completed',
    shipping_status: 'delivered',
    trackings: [{ status: 'cancelled', happened_at: '2026-12-11' }],
});
assert.equal(completed.current, 4);
assert.equal(completed.cancellation, null);
