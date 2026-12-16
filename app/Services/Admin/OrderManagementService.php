<?php

namespace App\Services\Admin;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ShippingStatus;
use App\Models\AdminActivityLog;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Shipment;
use App\Models\StockLog;
use App\Services\Integrations\DokuService;
use App\Services\Notifications\NotificationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderManagementService
{
    public function __construct(private readonly NotificationService $notifications) {}

    public function listing(array $filters): Builder
    {
        $first = OrderItem::query()->whereColumn('order_id', 'orders.id')->oldest('id')->limit(1);
        $columns = [
            'id' => 'order_number', 'date' => 'created_at', 'price' => 'grand_total',
            'amount' => 'amount', 'payment' => 'payment_status', 'status' => 'order_status', 'product' => 'product',
        ];

        return Order::query()
            ->select(['id', 'order_number', 'created_at', 'grand_total', 'payment_status', 'order_status'])
            ->addSelect(['product' => (clone $first)->select('product_name'), 'image' => $first->select('product_image_url')])
            ->withSum('items as amount', 'quantity')
            ->withCount('items')
            ->when(filled($filters['search']), function ($query) use ($filters) {
                $term = '%'.ltrim($filters['search'], '#').'%';
                $query->where(fn ($q) => $q->where('order_number', 'like', $term)
                    ->orWhereHas('items', fn ($items) => $items->where('product_name', 'like', $term)));
            })
            ->when($filters['status'], fn ($q, $status) => $q->where('order_status', $status))
            ->when($filters['payment'], fn ($q, $payment) => $q->whereIn('payment_status', $payment === 'Paid'
                ? [PaymentStatus::Paid->value] : ['pending', 'expired', 'failed', 'cancelled']))
            ->orderBy($columns[$filters['sort']], $filters['direction'])
            ->orderByDesc('id');
    }

    public function listRow(Order $order): array
    {
        return [
            'key' => $order->id,
            'id' => $order->order_number,
            'product' => ($order->product ?? '—').($order->items_count > 1 ? ' +'.($order->items_count - 1) : ''),
            'image' => $order->image,
            'date' => $order->created_at?->format('d M Y'),
            'price' => (float) $order->grand_total,
            'amount' => (int) $order->amount,
            'payment' => Str::headline($order->payment_status),
            'status' => Str::headline($order->order_status),
        ];
    }

    public function metrics(string $period): array
    {
        $days = ['Week' => 7, 'Month' => 30, 'Year' => 365][$period];
        $start = today()->subDays($days - 1);
        $counts = Order::query()->where('created_at', '>=', $start->copy()->subDays($days))
            ->selectRaw('order_status, count(*) as total, sum(case when created_at >= ? then 1 else 0 end) as current_count', [$start])
            ->groupBy('order_status')->get();

        return collect([null, 'pending_payment', 'completed', 'cancelled'])->map(function ($status) use ($counts) {
            $rows = $status ? $counts->where('order_status', $status) : $counts;
            $current = (int) $rows->sum('current_count');
            $previous = $rows->sum('total') - $current;

            return ['count' => $current, 'change' => $previous ? round(100 * ($current - $previous) / $previous, 1) : null];
        })->all();
    }

    public function detailData(Order $order): array
    {
        $order->load([
            'items.variant:id,sku,color_name,size',
            'address',
            'payment.logs' => fn ($query) => $query->latest(),
            'shipment.trackings' => fn ($query) => $query->latest('happened_at'),
        ]);

        return [
            'order' => $this->detail($order),
            'options' => $this->options(),
        ];
    }

    public function allowedStatuses(Order $order): array
    {
        if ($order->payment_status !== PaymentStatus::Paid->value || ($order->stock_reserved_at && ! $order->stock_finalized_at)) {
            return [];
        }

        $order->loadMissing('shipment');

        if (! in_array($order->order_status, ['completed', 'cancelled', 'refunded', 'shipment_failed'], true)
            && $order->shipment && $order->shipping_status === $order->shipment->shipping_status
            && (ShippingStatus::issueDetails($order->shipment->shipping_status, $order->shipment->raw_order_response)['is_terminal'] ?? false)) {
            return [OrderStatus::ShipmentFailed->value];
        }

        return match ($order->order_status) {
            OrderStatus::Paid->value => [OrderStatus::Processing->value],
            OrderStatus::Processing->value => [OrderStatus::ReadyToShip->value],
            OrderStatus::Delivered->value => $order->shipment?->shipping_status === ShippingStatus::Delivered->value
                && $order->shipping_status === ShippingStatus::Delivered->value ? [OrderStatus::Completed->value] : [],
            default => [],
        };
    }

    public function updateStatus(Order $order, string $target, ?string $reason = null): void
    {
        DB::transaction(function () use ($order, $target, $reason): void {
            $order = Order::query()->whereKey($order->id)->lockForUpdate()->firstOrFail();
            $order->setRelation('shipment', Shipment::query()->where('order_id', $order->id)->lockForUpdate()->first());

            if (! in_array($target, $this->allowedStatuses($order), true)) {
                throw ValidationException::withMessages(['status' => 'Perubahan status tidak sesuai flow order atau pembayaran dan pengiriman belum terkonfirmasi.']);
            }

            $payload = ['order_status' => $target];

            if ($target === OrderStatus::ShipmentFailed->value) {
                if (trim($reason ?? '') === '' || mb_strlen($reason ?? '') > 1000) {
                    throw ValidationException::withMessages(['reason' => 'Tuliskan alasan gagal kirim, maksimal 1000 karakter.']);
                }
                $order->shipment->trackings()->create([
                    'status' => $order->shipment->shipping_status,
                    'description' => 'Admin menandai pesanan gagal dikirim. '.trim($reason),
                    'happened_at' => now(),
                    'raw_payload' => ['source' => 'admin_order_failure', 'actor_id' => auth()->id(), 'reason' => trim($reason)],
                ]);
            }

            if ($target === OrderStatus::Completed->value) {
                $payload['completed_at'] = $order->completed_at ?? now();
            }

            $order->update($payload);
            $this->notifications->forOrder($order,
                $target === OrderStatus::ShipmentFailed->value ? 'Pesanan gagal dikirim' : 'Order status updated',
                $target === OrderStatus::ShipmentFailed->value ? "Pengiriman pesanan {$order->order_number} tidak dapat diselesaikan. Hubungi toko untuk tindak lanjut." : "Order {$order->order_number} sekarang berstatus {$target}.", 'order');
        });
    }

    public function updateNotes(Order $order, ?string $notes): void
    {
        $order->update(['notes' => $notes]);
    }

    public function options(): array
    {
        return [
            'paymentStatuses' => PaymentStatus::values(),
            'orderStatuses' => OrderStatus::values(),
            'shippingStatuses' => ShippingStatus::values(),
        ];
    }

    public function row(Order $order): array
    {
        return [
            'id' => $order->id,
            'order_number' => $order->order_number,
            'customer_name' => $order->customer_name,
            'customer_email' => $order->customer_email,
            'customer_phone' => $order->customer_phone,
            'grand_total' => $order->grand_total,
            'payment_status' => $order->payment_status,
            'order_status' => $order->order_status,
            'shipping_status' => $order->shipping_status,
            'courier' => $order->shipment?->courier_company,
            'waybill_id' => $order->shipment?->waybill_id,
            'created_at' => $order->created_at?->toFormattedDateString(),
        ];
    }

    private function detail(Order $order): array
    {
        $stockMovements = StockLog::query()
            ->where('reference_type', 'order')
            ->where('reference_id', $order->id)
            ->whereIn('product_variant_id', $order->items->pluck('product_variant_id')->filter()->unique())
            ->oldest('created_at')
            ->orderBy('id')
            ->get(['id', 'product_variant_id', 'quantity', 'stock_before', 'stock_after', 'created_at'])
            ->groupBy('product_variant_id');

        return [
            ...$this->row($order),
            'created_at' => $order->created_at?->toISOString(),
            'allowedStatuses' => $this->allowedStatuses($order),
            'shipping_issue' => ShippingStatus::issueDetails($order->shipment?->shipping_status ?? $order->shipping_status, $order->shipment?->raw_order_response),
            'status_history' => AdminActivityLog::query()
                ->with('user:id,name')
                ->where('reference_type', 'admin.orders.status')
                ->where('reference_id', $order->id)
                ->latest('id')
                ->get()
                ->map(fn (AdminActivityLog $log): array => [
                    'id' => $log->id,
                    'status' => $log->new_values['status'] ?? null,
                    'reason' => $log->new_values['reason'] ?? null,
                    'actor' => $log->user?->name ?? 'Admin',
                    'created_at' => $log->created_at?->toISOString(),
                ])->values(),
            'subtotal' => $order->subtotal,
            'discount_amount' => $order->discount_amount,
            'shipping_cost' => $order->shipping_cost,
            'service_fee' => $order->service_fee,
            'voucher_code' => $order->voucher_code,
            'notes' => $order->notes,
            'paid_at' => $order->paid_at?->toISOString(),
            'cancelled_at' => $order->cancelled_at?->toISOString(),
            'expired_at' => $order->expired_at?->toISOString(),
            'completed_at' => $order->completed_at?->toISOString(),
            'shipped_at' => $order->shipment?->shipped_at?->toISOString(),
            'delivered_at' => $order->shipment?->delivered_at?->toISOString(),
            'shipment_cancelled_at' => $order->shipment?->cancelled_at?->toISOString(),
            'no_return_refund_agreed' => $order->no_return_refund_agreed,
            'no_return_refund_agreed_at' => $order->no_return_refund_agreed_at?->toISOString(),
            'items' => $order->items->map(fn ($item): array => [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'product_variant_id' => $item->product_variant_id,
                'product_name' => $item->product_name,
                'product_sku' => $item->product_sku,
                'variant_sku' => $item->variant_sku,
                'color_name' => $item->color_name,
                'size' => $item->size,
                'price' => $item->price,
                'quantity' => $item->quantity,
                'subtotal' => $item->subtotal,
                'weight' => $item->weight,
                'product_image_url' => $item->product_image_url,
                'stock_movements' => $stockMovements->get($item->product_variant_id, collect())->map(fn (StockLog $log): array => [
                    'id' => $log->id,
                    'quantity' => $log->quantity,
                    'stock_before' => $log->stock_before,
                    'stock_after' => $log->stock_after,
                    'created_at' => $log->created_at?->toISOString(),
                ])->values()->all(),
            ])->values(),
            'address' => $order->address,
            'payment' => $order->payment ? [...$order->payment->only([
                'id', 'payment_provider', 'payment_method', 'provider_reference', 'transaction_status',
                'gross_amount', 'currency', 'paid_at', 'expired_at', 'expires_at', 'failure_reason', 'last_synced_at',
            ]), 'payment_method_label' => DokuService::PAYMENT_METHODS[$order->payment->payment_method]['label'] ?? $order->payment->payment_method] : null,
            'payment_logs' => $order->payment?->logs?->map(fn ($log): array => [
                'id' => $log->id,
                'event_type' => $log->event_type,
                'transaction_status' => $log->transaction_status,
                'processed_at' => $log->processed_at?->toISOString(),
                'created_at' => $log->created_at?->toISOString(),
            ])->values() ?? [],
            'shipment' => $order->shipment,
            'trackings' => $order->shipment?->trackings?->map(fn ($tracking): array => [
                'id' => $tracking->id,
                'status' => $tracking->status,
                'description' => $tracking->description,
                'location' => $tracking->location,
                'happened_at' => $tracking->happened_at?->toISOString(),
            ])->values() ?? [],
        ];
    }
}
