<?php

namespace App\Services;

use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ProductVariant;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

class AdminDashboardService
{
    public function overview(Request $request): array
    {
        $dates = $request->validate([
            'date_from' => ['required_with:date_to', 'date_format:Y-m-d', 'before_or_equal:today'],
            'date_to' => ['required_with:date_from', 'date_format:Y-m-d', 'after_or_equal:date_from', 'before_or_equal:today'],
        ]);
        $today = CarbonImmutable::today();
        $start = isset($dates['date_from']) ? CarbonImmutable::parse($dates['date_from']) : null;
        $end = isset($dates['date_to']) ? CarbonImmutable::parse($dates['date_to']) : $today;
        $orders = Order::query()->where('orders.created_at', '<=', $end->endOfDay());
        $paid = Order::query()->where('payment_status', PaymentStatus::Paid->value)->where('paid_at', '<=', $end->endOfDay());
        if ($start) {
            $orders->where('orders.created_at', '>=', $start);
            $paid->where('paid_at', '>=', $start);
        }
        $items = OrderItem::query()->whereIn('order_id', (clone $paid)->select('id'));

        $dailyOrders = (clone $orders)->selectRaw('date(created_at) as day, count(*) as total')
            ->groupBy('day')->pluck('total', 'day');
        $payments = $paid->selectRaw('date(paid_at) as day, sum(grand_total) as revenue, count(*) as paid_count')
            ->groupBy('day')->get()->keyBy('day');
        $revenue = (float) $payments->sum('revenue');
        $paidCount = (int) $payments->sum('paid_count');
        $days = $dailyOrders->keys()->merge($payments->keys())->unique()->sort()->values();
        $chartStart = $start ?? ($days->isNotEmpty() ? CarbonImmutable::parse($days->first()) : $end);
        // Avoid generating years of empty points for long historical ranges.
        if ($days->isNotEmpty() && $chartStart->diffInDays($end) < 366) {
            $days = collect($chartStart->daysUntil($end))->map(fn ($date) => $date->toDateString());
        }
        $statuses = (clone $orders)->selectRaw('order_status, count(*) as total')
            ->groupBy('order_status')->pluck('total', 'order_status')->map(fn ($count) => (int) $count);

        return [
            'today' => $today->toDateString(),
            'range' => [$start?->toDateString(), $end->toDateString()],
            'totalOrders' => $dailyOrders->sum(),
            'revenue' => $revenue,
            'average' => $paidCount ? round($revenue / $paidCount) : 0,
            'sold' => (int) (clone $items)->sum('quantity'),
            'series' => $days
                ->map(fn ($day) => [
                    'date' => $day,
                    'orders' => (int) $dailyOrders->get($day, 0),
                    'revenue' => (float) ($payments->get($day)?->revenue ?? 0),
                ]),
            'statuses' => array_replace(array_fill_keys(['pending_payment', 'processing', 'shipped', 'completed', 'cancelled'], 0), $statuses->all()),
            'recent' => (clone $orders)->latest()->latest('id')->limit(5)
                ->get(['id', 'order_number', 'customer_name', 'created_at', 'order_status'])
                ->map(fn (Order $order) => [
                    'id' => $order->id,
                    'number' => $order->order_number,
                    'customer' => $order->customer_name,
                    'date' => $order->created_at->toDateString(),
                    'status' => $order->order_status,
                ]),
            'lowStock' => $this->lowStock(),
            'best' => $this->bestSellers($items),
        ];
    }

    private function lowStock(): Collection
    {
        return ProductVariant::query()->where('is_active', true)
            ->whereHas('product', fn ($query) => $query->where('status', 'published'))
            ->with(['product:id,name', 'product.primaryImage:id,product_id,image_url'])
            ->select('product_variants.*')->selectRaw(ProductVariant::AVAILABLE_STOCK_SQL.' as available')
            ->whereRaw('('.ProductVariant::AVAILABLE_STOCK_SQL.') <= 5')
            ->orderBy('available')->orderBy('id')->limit(5)->get()
            ->map(fn (ProductVariant $item) => [
                'id' => $item->id,
                'productId' => $item->product_id,
                'name' => $item->product->name,
                'variant' => $this->variantLabel($item->size, $item->color_name, $item->sku),
                'image' => $item->image_url ?: $item->product->primaryImage?->image_url,
                'stock' => (int) $item->available,
            ]);
    }

    private function bestSellers(Builder $items): Collection
    {
        $ranking = $items->selectRaw('max(id) as snapshot_id, sum(quantity) as units, sum(subtotal) as revenue')
            ->groupBy('product_variant_id')
            ->groupByRaw('case when product_variant_id is null then variant_sku end')
            ->groupByRaw('case when product_variant_id is null and variant_sku is null then product_name end')
            ->groupByRaw('case when product_variant_id is null and variant_sku is null then variant_name end')
            ->orderByDesc('units')->orderByDesc('revenue')->orderByDesc('snapshot_id')->limit(5);

        return OrderItem::query()->joinSub($ranking, 'ranking', 'ranking.snapshot_id', '=', 'order_items.id')
            ->orderByDesc('units')->orderByDesc('revenue')->orderByDesc('snapshot_id')->get()
            ->map(fn (OrderItem $item) => [
                'id' => $item->id,
                'name' => $item->product_name,
                'variant' => $this->variantLabel($item->size, $item->color_name),
                'image' => $item->product_image_url,
                'units' => (int) $item->units,
                'revenue' => (float) $item->revenue,
            ]);
    }

    private function variantLabel(?string $size, ?string $color, ?string $sku = null): string
    {
        return implode(' · ', array_filter([is_numeric($size) ? $size.' mL' : $size, $color, $sku]));
    }
}
