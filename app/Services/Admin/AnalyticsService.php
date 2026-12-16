<?php

namespace App\Services\Admin;

use App\Enums\ShippingStatus;
use App\Models\ProductVariant;
use Carbon\CarbonImmutable as Date;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class AnalyticsService
{
    private const ZONE = 'Asia/Jakarta';

    private const TABS = ['Overview', 'Sales', 'Products', 'Variants', 'Customers', 'Geography', 'Inventory', 'Marketing', 'Operations'];

    private array $panels = [];

    private array $filters;

    private Date $start;

    private Date $end;

    private int $days;

    private Collection $stock;

    private Collection $first;

    private Collection $orders;

    private Collection $paid;

    private Collection $prior;

    private Collection $lines;

    private Collection $previous;

    private Collection $catalog;

    private Collection $history;

    private function panel(string $title, string $type, iterable $rows, string $note = ''): void
    {
        $rows = collect($rows)->values()->all();
        $this->panels[] = compact('title', 'type', 'rows', 'note');
    }

    private function date($value): Date
    {
        return Date::parse($value, config('app.timezone'))->setTimezone(self::ZONE);
    }

    private function pct($a, $b): ?float
    {
        return $b ? round($a * 100 / $b, 2) : null;
    }

    private function bucket(Date $day): string
    {
        return match ($this->filters['interval']) {
            'Weekly' => $day->startOfWeek()->toDateString(),
            'Monthly' => $day->format('Y-m'),
            default => $day->toDateString(),
        };
    }

    private function normalize($size): string
    {
        return is_numeric($size) ? $size.' mL' : ($size ?: 'Unknown');
    }

    public function report(Request $request): array
    {
        $this->panels = [];
        $today = Date::now(self::ZONE)->startOfDay();
        $fields = ['category', 'product', 'variant', 'capacity', 'color', 'province', 'city', 'method', 'courier'];
        $data = $request->validate([
            'tab' => 'nullable|in:'.implode(',', self::TABS),
            'period' => 'nullable|in:Today,Yesterday,Last 7 days,Last 30 days,Last 90 days,This month,Last month,This year,All time,Custom',
            'from' => 'required_if:period,Custom|nullable|date_format:Y-m-d|after_or_equal:2000-01-01|before_or_equal:'.$today->toDateString(),
            'to' => 'required_if:period,Custom|nullable|date_format:Y-m-d|after_or_equal:from|before_or_equal:'.$today->toDateString(),
            'source' => 'nullable|in:Demo,Live,All',
            'buyer' => 'nullable|in:New,Returning',
            'interval' => 'nullable|in:Daily,Weekly,Monthly',
            'compare' => 'nullable|boolean',
            ...array_fill_keys($fields, 'nullable|string|max:255'),
        ]);
        $tab = $data['tab'] ?? 'Overview';
        $period = $data['period'] ?? 'Last 30 days';
        $live = fn ($q) => $q->where('source_channel', '!=', 'demo')->orWhereNull('source_channel');
        $source = $data['source'] ?? (DB::table('orders')->where($live)->exists() || ! DB::table('orders')->where('source_channel', 'demo')->exists() ? 'Live' : 'Demo');
        $base = DB::table('orders as o')->when($source === 'Demo', fn ($q) => $q->where('source_channel', 'demo'))->when($source === 'Live', fn ($q) => $q->where($live));
        $this->end = match ($period) {
            'Yesterday' => $today->subDay(),
            'Last month' => $today->startOfMonth()->subDay(),
            'Custom' => Date::parse($data['to'], self::ZONE),
            default => $today,
        };
        $this->start = match ($period) {
            'Today','Yesterday' => $this->end,
            'This month','Last month' => $this->end->startOfMonth(),
            'This year' => $today->startOfYear(),
            'All time' => $this->date(collect([(clone $base)->min('created_at'), (clone $base)->min('paid_at'), $source === 'Demo' ? null : DB::table('store_events')->min('created_at')])->filter()->min() ?? now())->startOfDay()->min($today),
            'Custom' => Date::parse($data['from'], self::ZONE),
            default => $today->subDays((int) explode(' ', $period)[1] - 1),
        };
        $this->days = 1 + (int) $this->start->diffInDays($this->end);
        $compare = $period === 'All time' ? 0 : (int) ($data['compare'] ?? 1);
        $interval = $data['interval'] ?? ($this->days > 365 ? 'Monthly' : ($this->days > 90 ? 'Weekly' : 'Daily'));
        $this->filters = $f = [...array_intersect_key(array_filter($data, fn ($v) => filled($v)), array_flip([...$fields, 'buyer'])), ...compact('tab', 'period', 'source', 'compare', 'interval'), 'from' => $this->start->toDateString(), 'to' => $this->end->toDateString()];
        $since = $this->start->subDays($compare * $this->days)->utc();
        $until = $this->end->addDay()->utc();
        $this->first = (clone $base)->where('payment_status', 'paid')->whereNotNull('user_id')->where('paid_at', '<', $until)
            ->selectRaw('user_id,min(paid_at) first_paid')->groupBy('user_id')->pluck('first_paid', 'user_id');
        $this->catalog = ProductVariant::query()->with(['product:id,name,status,category_id', 'product.category:id,name', 'product.primaryImage:id,product_id,image_url'])->whereHas('product')->get()->map(function ($v) {
            return ['category' => $v->product->category?->name ?? 'Uncategorized', 'product' => $v->product->name, 'variant' => $v->sku ?: 'Unknown', 'capacity' => $this->normalize($v->size), 'color' => $v->color_name ?: 'Unknown', '_id' => $v->id, '_product' => $v->product_id, '_image' => $v->image_url ?: $v->product->primaryImage?->image_url, '_hex' => $v->color_hex, '_created' => $v->created_at?->toDateString(), '_active' => $v->is_active && $v->product->status === 'published', 'stock' => $v->stock, 'reserved' => $v->reserved_stock, 'available' => max(0, $v->stock - $v->reserved_stock)];
        })->keyBy('_id');
        $itemFilters = array_intersect_key($f, array_flip(array_slice($fields, 0, 5)));
        $match = fn ($line) => ! array_diff_assoc($itemFilters, $line);
        $this->stock = $this->catalog->filter($match)->where('_active', true);
        $query = (clone $base)->leftJoin('order_addresses as a', 'o.id', '=', 'a.order_id')->leftJoin('payments as p', 'p.order_id', '=', 'o.id')->leftJoin('shipments as s', 's.order_id', '=', 'o.id')
            ->where(function ($q) use ($since, $until) {
                $q->whereBetween('o.paid_at', [$since, $until])->orWhereBetween('o.created_at', [$this->start->utc(), $until]);
            })
            ->select('o.id', 'o.user_id', 'o.customer_name', 'o.created_at', 'o.paid_at', 'o.completed_at', 'o.order_status', 'o.payment_status', 'o.grand_total', 'o.subtotal', 'o.discount_amount', 'o.shipping_cost', 'o.insurance_cost', 'o.service_fee', 'o.voucher_code', 'o.campaign', 'o.visit_key', 'o.stock_reserved_at', 'o.stock_released_at', 'o.stock_finalized_at', 'a.city', 'a.province', 'p.payment_method as method', 's.courier_company as courier', 's.shipped_at', 's.delivered_at')
            ->selectRaw('coalesce(s.shipping_status,o.shipping_status) as shipping');
        $orders = $query->get()->keyBy('id');
        $options = [];
        foreach (['province', 'city', 'method', 'courier'] as $key) {
            $options[$key] = $orders->pluck($key)->push($f[$key] ?? null)->filter()->unique()->sort()->values();
            if (isset($f[$key])) {
                $orders = $orders->whereStrict($key, $f[$key]);
            }
        }
        foreach ($orders as $o) {
            $o->created = $this->date($o->created_at);
            $o->paid = $o->paid_at && $o->payment_status === 'paid' ? $this->date($o->paid_at) : null;
            $o->buyer = $o->user_id && $this->first->has($o->user_id) ? ($this->date($this->first[$o->user_id])->lt($this->start) ? 'Returning' : 'New') : 'Unknown';
            if ($o->paid && $o->paid->lt($this->start) && $o->user_id && $this->first->has($o->user_id)) {
                $o->buyer = $this->date($this->first[$o->user_id])->lt($since) ? 'Returning' : 'New';
            }
        }
        if (isset($f['buyer'])) {
            $orders = $orders->where('buyer', $f['buyer']);
        }
        $lines = collect();
        foreach ($orders->keys()->chunk(800) as $ids) {
            $items = DB::table('order_items as i')->leftJoin('products as p', 'p.id', '=', 'i.product_id')->leftJoin('categories as c', 'c.id', '=', 'p.category_id')
                ->whereIn('i.order_id', $ids)->select('i.order_id', 'i.product_id', 'i.product_variant_id', 'i.analytics_snapshot', 'i.product_name', 'i.variant_sku', 'i.variant_name', 'i.size', 'i.color_name', 'i.quantity', 'i.subtotal', 'i.product_image_url', 'c.name as category')->get();
            foreach ($items as $i) {
                $snap = json_decode($i->analytics_snapshot ?? 'null', true);
                $order = $orders[$i->order_id];
                $cost = $snap['cost'] ?? null;
                $lines->push(['order' => $order->id, 'buyer' => $order->user_id, '_product' => $i->product_id, '_id' => $i->product_variant_id, 'product' => $i->product_name, 'variant' => $i->variant_sku ?: ($i->variant_name ?: 'Unknown'), 'capacity' => $this->normalize($i->size), 'color' => $i->color_name ?: 'Unknown', 'category' => ($snap ? ($snap['category'] ?? null) : $i->category) ?: 'Uncategorized', 'units' => $i->quantity, 'sales' => (float) $i->subtotal, '_image' => $i->product_image_url, 'cost' => $cost === null ? null : $cost * $i->quantity, 'flash' => $snap['flash'] ?? null, '_date' => $order->paid?->toDateString(), 'discount' => $order->subtotal > 0 ? $i->subtotal * $order->discount_amount / $order->subtotal : 0]);
            }
        }
        foreach (array_slice($fields, 0, 5) as $key) {
            $options[$key] = $this->catalog->pluck($key)->concat($lines->pluck($key))->push($f[$key] ?? null)->filter()->unique()->sort()->values();
        }
        $options['buyer'] = ['New', 'Returning'];
        $lines = $lines->filter($match);
        if ($itemFilters) {
            $orders = $orders->only($lines->pluck('order')->all());
        }
        $this->orders = $orders->filter(fn ($o) => $o->created->gte($this->start) && $o->created->lt($until));
        $payments = $orders->filter(fn ($o) => $o->paid && $o->paid->gte($since) && $o->paid->lt($until));
        [$this->paid,$this->prior] = $payments->partition(fn ($o) => $o->paid->gte($this->start));
        $this->lines = $lines->filter(fn ($i) => $this->paid->has($i['order']));
        $this->previous = $lines->filter(fn ($i) => $this->prior->has($i['order']));
        $this->history = $lines->filter(fn ($i) => $this->orders->has($i['order']));
        $this->summary();
        match ($tab) {
            'Overview' => $this->overview(),
            'Sales' => $this->sales(),
            'Products' => $this->products(),
            'Variants' => $this->variants(),
            'Customers' => $this->customers(),
            'Geography' => $this->geography(),
            'Inventory' => $this->inventory(),
            'Marketing' => $this->marketing(),
            'Operations' => $this->operations(),
        };

        return ['tabs' => self::TABS, 'filters' => $f, 'options' => $options, 'today' => $today->toDateString(), 'panels' => $this->panels,
            'choices' => $this->catalog->map(fn ($v) => ['id' => $v['_id'], 'product' => $v['product'], 'sku' => $v['variant'], 'image' => $v['_image']])->values()];
    }

    private function summary(): void
    {
        $metrics = fn ($orders, $items) => ['Total paid' => $orders->sum('grand_total'), 'Paid orders' => $orders->count(), 'Units sold' => $items->sum('units'), 'Avg. order' => $orders->avg('grand_total')];
        $previous = $metrics($this->prior, $this->previous);
        $cards = [];
        foreach ($metrics($this->paid, $this->lines) as $key => $value) {
            $cards[] = ['metric' => $key, 'value' => $value, 'previous' => $this->filters['compare'] ? $previous[$key] : null];
        }
        $this->panel('Summary', 'metrics', $cards);
        if (! in_array($this->filters['tab'], ['Overview', 'Sales', 'Customers', 'Variants'])) {
            return;
        }
        $group = fn ($orders) => $orders->groupBy(fn ($o) => $o->paid->toDateString());
        $days = $group($this->paid);
        $old = $group($this->prior);
        $units = $this->lines->groupBy('_date');
        $past = $this->previous->groupBy('_date');
        $series = [];
        foreach ($this->start->daysUntil($this->end) as $day) {
            $key = $this->bucket($day);
            $date = $day->toDateString();
            $prev = $day->subDays($this->days)->toDateString();
            $series[$key] ??= ['date' => $key];
            foreach (['' => [$days->get($date, collect()), $units->get($date, collect())], 'prior_' => [$old->get($prev, collect()), $past->get($prev, collect())]] as $prefix => [$orders,$items]) {
                foreach (['revenue' => $orders->sum('grand_total'), 'orders' => $orders->count(), 'units' => $items->sum('units')] as $k => $n) {
                    $field = $prefix.$k;
                    $series[$key][$field] = ($series[$key][$field] ?? 0) + $n;
                }
                $series[$key][$prefix.'buyers'] = array_unique(array_merge($series[$key][$prefix.'buyers'] ?? [], $orders->pluck('user_id')->filter()->all()));
            }
        }
        foreach ($series as &$row) {
            $row['buyers'] = count($row['buyers']);
            $row['prior_buyers'] = count($row['prior_buyers']);
            if (! $this->filters['compare']) {
                unset($row['prior_buyers'], $row['prior_orders'], $row['prior_units'], $row['prior_revenue']);
            }
        }
        unset($row);
        $this->panel('Sales performance', 'trend', $series, 'Payment date · WIB');
    }

    private function totals(Collection $rows): array
    {
        return ['units' => $rows->sum('units'), 'sales' => $rows->sum('sales'), 'orders' => $rows->pluck('order')->unique()->count(), 'buyers' => $rows->pluck('buyer')->filter()->unique()->count()];
    }

    private function ranks(string $field): Collection
    {
        $previous = $this->previous->groupBy($field);
        $total = $this->lines->sum('units');

        return $this->lines->groupBy($field)->map(function ($rows, $name) use ($field, $previous, $total) {
            $t = $this->totals($rows);
            $old = $previous->get($name, collect())->sum('units');
            $one = $rows->first();
            $extra = match ($field) {
                'product' => ['category' => $one['category']],
                'variant' => ['product' => $one['product'], 'capacity' => $one['capacity'], 'color' => $one['color']],
                'category' => ['products' => $rows->pluck('product')->unique()->count()],
                default => [],
            };
            $stock = $this->stock->where($field, $name);
            $complete = $rows->whereNull('cost')->isEmpty();

            return [$field => $name, ...$extra, ...$t, 'share' => $this->pct($t['units'], $total), 'avg_price' => $t['sales'] / $t['units'], 'available' => $stock->sum('available'), 'growth' => $this->filters['compare'] ? $this->pct($t['units'] - $old, $old) : null, 'profit' => $complete ? $rows->sum('sales') - $rows->sum('discount') - $rows->sum('cost') : null, '_image' => $one['_image'] ?? ($stock->first()['_image'] ?? null), '_hex' => $stock->first()['_hex'] ?? null];
        })->sortByDesc('units')->values();
    }

    private function places(string $field): Collection
    {
        $lines = $this->lines->groupBy('order');

        return $this->paid->groupBy(fn ($o) => $o->$field ?: 'Unknown')->map(function ($orders, $place) use ($field, $lines) {
            $items = $orders->flatMap(fn ($o) => $lines->get($o->id, collect())->all());
            $favorite = fn ($key) => $items->groupBy($key)->map->sum('units')->sortDesc()->keys()->first();
            $hours = $this->durations($orders, 'shipped_at', 'delivered_at');

            return [$field => $place, 'orders' => $orders->count(), 'buyers' => $orders->pluck('user_id')->filter()->unique()->count(), 'revenue' => $orders->sum('grand_total'), 'units' => $items->sum('units'), 'avg_order' => $orders->avg('grand_total'), 'share' => $this->pct($orders->count(), $this->paid->count()),
                ...($field === 'province' ? ['cities' => $orders->pluck('city')->unique()->count()] : ['province' => $orders->first()->province]),
                'category' => $favorite('category'), 'product' => $favorite('product'), 'capacity' => $favorite('capacity'), 'color' => $favorite('color'), 'avg_shipping' => $orders->avg('shipping_cost'), 'shipping_ratio' => $this->pct($orders->sum('shipping_cost'), $orders->sum('subtotal')), 'hours' => $hours->avg()];
        })->sortByDesc('orders')->values();
    }

    private function overview(): void
    {
        $categories = $this->ranks('category');
        $cities = $this->places('city');
        $products = $this->ranks('product');
        $sizes = $this->ranks('capacity');
        $colors = $this->ranks('color');
        $this->panel('Sales by category', 'bars', $categories);
        $this->panel('Top buying cities', 'bars', $cities);
        $this->panel('Best selling products', 'table', $products, 'Ranked by units · product sales before order discounts');
        $this->panel('Popular capacities', 'bars', $sizes);
        $this->panel('Popular colors', 'donut', $colors);
        $insights = [];
        foreach (['Category' => $categories, 'Capacity' => $sizes, 'Color' => $colors, 'City' => $cities] as $label => $rows) {
            if ($r = $rows->first()) {
                $key = strtolower($label);
                $metric = $key === 'city' ? 'orders' : 'units';
                $insights[] = ['signal' => $label, 'finding' => $r[$key].' leads with '.$r[$metric].' '.$metric.' ('.$r['share'].'%).', '_tab' => match ($label) {
                    'City' => 'Geography','Category' => 'Products',default => 'Variants'
                }];
            }
        }
        if ($this->paid->isNotEmpty()) {
            $risk = $this->inventoryRows()->filter(fn ($row) => $row['days_left'] !== null && $row['days_left'] <= 7);
            if ($risk->count()) {
                $insights[] = ['signal' => 'Stock alert', 'finding' => $risk->count().' SKUs have at most seven days of cover at this sales rate.', '_tab' => 'Inventory'];
            }
            $repeat = $this->paid->whereNotNull('user_id')->groupBy('user_id');
            if ($repeat->count()) {
                $insights[] = ['signal' => 'Retention', 'finding' => $this->pct($repeat->filter(fn ($g) => $g->count() > 1)->count(), $repeat->count()).'% of buyers ordered more than once.', '_tab' => 'Customers'];
            }
            $up = $products->where('growth', '>', 0)->sortByDesc('growth')->first();
            if ($up) {
                $insights[] = ['signal' => 'Growing', 'finding' => $up['product'].' grew '.$up['growth'].'% in units vs. the prior period.', '_tab' => 'Products'];
            }
            $slow = $this->slow();
            if ($slow->count()) {
                $insights[] = ['signal' => 'Opportunity', 'finding' => $slow->count().' stocked products have low sales. Review for a promotion.', '_tab' => 'Products'];
            }
        }
        $this->panel('Business insights', 'insights', $insights);
    }

    private function sales(): void
    {
        $p = $this->paid;
        $gross = $this->lines->sum('sales');
        $discount = $this->lines->sum('discount');
        $net = $gross - $discount;
        $covered = $this->lines->whereNotNull('cost');
        $cost = $covered->count() === $this->lines->count() && $covered->count() ? $covered->sum('cost') : null;
        $profit = $cost !== null ? $net - $cost : null;
        $values = ['Gross product sales' => $gross, 'Allocated discount' => -$discount, 'Net product sales' => $net, 'Shipping' => $p->sum('shipping_cost'), 'Insurance' => $p->sum('insurance_cost'), 'Service fees' => $p->sum('service_fee'), 'Total paid' => $p->sum('grand_total')];
        $this->panel('Sales breakdown', 'bars', collect($values)->map(fn ($v, $key) => ['component' => $key, 'amount' => $v]), 'Discount allocated by item value · fees for matching orders');
        $this->panel('Margins & basket size', 'facts', [
            ['metric' => 'Units per order', 'value' => $p->count() ? $this->lines->sum('units') / $p->count() : null],
            ['metric' => 'Cost coverage', 'value' => $this->pct($covered->sum('units'), $this->lines->sum('units')), 'unit' => '%'],
            ['metric' => 'Cost of goods', 'value' => $cost, 'unit' => 'Rp'],
            ['metric' => 'Gross profit', 'value' => $profit, 'unit' => 'Rp'],
            ['metric' => 'Gross margin', 'value' => $this->pct($profit, $profit === null ? 0 : $net), 'unit' => '%'],
        ], 'Gross profit requires unit costs on every sold item.');
        $week = [];
        $grid = [];
        foreach (['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as $day) {
            $orders = $p->filter(fn ($o) => $o->paid->format('D') === $day);
            $week[] = ['day' => $day, 'orders' => $orders->count(), 'revenue' => $orders->sum('grand_total')];
            $hours = $orders->countBy(fn ($o) => $o->paid->hour);
            $row = ['day' => $day];
            foreach (range(0, 23) as $hour) {
                $row[sprintf('%02d:00', $hour)] = $hours->get($hour, 0);
            }
            $grid[] = $row;
        }
        $this->panel('Orders by weekday', 'columns', $week);
        $ranges = [0 => 'Under 100k', 100000 => '100k – <200k', 200000 => '200k – <300k', 300000 => '300k – <500k', 500000 => '500k +'];
        $bounds = array_keys($ranges);
        $bins = [];
        foreach ($bounds as $index => $min) {
            $max = $bounds[$index + 1] ?? INF;
            $bins[] = ['range' => $ranges[$min], 'orders' => $p->filter(fn ($o) => $o->grand_total >= $min && $o->grand_total < $max)->count()];
        }
        $this->panel('Order value distribution', 'columns', $bins, 'Paid orders · IDR');
        $this->panel('Purchase hours', 'heat', $grid, 'Payments by weekday and hour · WIB');
        $this->panel('Payment composition', 'stack', $p->groupBy(fn ($o) => $this->bucket($o->paid))->sortKeys()->map(fn ($g, $date) => [
            'date' => $date, 'net' => $g->sum('subtotal') - $g->sum('discount_amount'), 'shipping' => $g->sum('shipping_cost'), 'insurance' => $g->sum('insurance_cost'), 'fees' => $g->sum('service_fee'),
        ]), 'Net product value plus fees · matching orders in IDR');
        $this->panel('Daily sales ledger', 'table', $p->groupBy(fn ($o) => $o->paid->toDateString())->sortKeysDesc()->map(fn ($group, $day) => ['date' => $day, 'orders' => $group->count(), 'gross' => $group->sum('subtotal'), 'discount' => $group->sum('discount_amount'), 'shipping' => $group->sum('shipping_cost'), 'revenue' => $group->sum('grand_total'), 'avg_order' => $group->avg('grand_total')]));
    }

    private function slow(): Collection
    {
        $items = $this->lines->groupBy('product');

        return $this->stock->groupBy('product')->map(function ($stock, $name) use ($items) {
            $sales = $items->get($name, collect());

            return ['product' => $name, 'available' => $stock->sum('available'), 'units' => $sales->sum('units'), 'last_sale' => $sales->max('_date'), 'status' => $sales->isEmpty() ? 'No sales' : 'Slow moving', '_created' => $stock->min('_created')];
        })->filter(fn ($r) => $r['available'] > 0 && $r['units'] <= max(2, $this->days / 15) && $r['_created'] <= $this->end->subDays(14)->toDateString())->sortBy('units');
    }

    private function products(): void
    {
        $categories = $this->ranks('category');
        $products = $this->ranks('product');
        $this->panel('Category leaders', 'bars', $categories);
        $this->panel('Product performance', 'scatter', $products, 'Units vs. product sales · bubble size = available stock');
        $this->panel('Category performance', 'table', $categories, 'Historical category where recorded · otherwise current catalog');
        $this->panel('Product ranking', 'table', $products->map(fn ($r, $i) => $r + ['status' => match (true) {
            ! $r['available'] => 'Out of stock',$r['available'] <= 5 => 'Low stock',$i < 3 => 'Best seller',$r['growth'] > 0 => 'Growing',$r['growth'] < 0 => 'Declining',default => 'Steady'
        }]), 'Share and growth by units · profit shown only with complete cost data');
        $this->panel('Slow moving products', 'table', $this->slow(), 'At most 2 units per 30 days (minimum threshold 2) · excludes products under 14 days old');
        $pairs = [];
        $counts = [];
        foreach ($this->lines->groupBy('order') as $items) {
            $names = $items->pluck('product')->unique()->sort()->values();
            foreach ($names as $idx => $a) {
                $counts[$a] = ($counts[$a] ?? 0) + 1;
                foreach ($names->slice($idx + 1) as $b) {
                    $pairs[$a][$b] = ($pairs[$a][$b] ?? 0) + 1;
                }
            }
        }
        $rows = [];
        foreach ($pairs as $a => $others) {
            foreach ($others as $b => $n) {
                if ($n >= 2) {
                    $rows[] = ['product' => $a, 'paired_with' => $b, 'orders' => $n, 'lift' => $n * $this->paid->count() / ($counts[$a] * $counts[$b])];
                }
            }
        }
        $this->panel('Frequently bought together', 'table', collect($rows)->sortByDesc('orders'), 'At least two shared orders · lift above 1 indicates a positive association');
    }

    private function variants(): void
    {
        $this->panel('Sales by capacity', 'bars', $this->ranks('capacity'));
        $this->panel('Sales by color', 'donut', $this->ranks('color'));
        $all = $this->lines->concat($this->stock);
        $colors = $all->pluck('color')->unique()->sort();
        $grid = [];
        foreach ($all->pluck('capacity')->unique()->sort(SORT_NATURAL) as $size) {
            $row = ['capacity' => $size];
            foreach ($colors as $color) {
                $matches = $all->where('capacity', $size)->where('color', $color);
                $row[' '.$color] = $matches->isEmpty() ? null : $matches->sum('units');
            }
            $grid[] = $row;
        }
        $this->panel('Capacity × color', 'heat', $grid, 'Units sold · dash = no listed combination or matching sales · select a cell to explore');
        foreach (['capacity', 'color'] as $key) {
            $top = $this->ranks($key)->take(5)->pluck($key);
            $trend = $this->lines->groupBy(fn ($r) => $this->bucket(Date::parse($r['_date'])))->sortKeys()->map(function ($items, $date) use ($key, $top) {
                $row = ['date' => $date];
                foreach ($top as $label) {
                    $row[' '.$label] = $items->where($key, $label)->sum('units');
                }

                return $row;
            });
            $this->panel(ucfirst($key).' trend', 'lines', $trend, 'Units · five leading options · periods with sales');
        }
        $stock = $this->inventoryRows()->keyBy('variant');
        $this->panel('Best selling variants', 'table', $this->ranks('variant')->map(fn ($r) => $r + ['daily' => $r['units'] / $this->days, 'days_left' => $stock->get($r['variant'])['days_left'] ?? null, 'status' => $stock->get($r['variant'])['status'] ?? 'Historical']));
        $this->panel('Variant mix by product', 'table', $this->inventoryRows(), 'Choose a product with Filters to isolate its SKU mix · includes unsold variants');
    }

    private function customers(): void
    {
        $groups = $this->paid->whereNotNull('user_id')->groupBy('user_id');
        $median = $groups->map->sum('grand_total')->median();
        $buyers = $groups->map(function ($orders, $id) use ($median) {
            $last = $orders->max('paid');
            $days = (int) $last->startOfDay()->diffInDays($this->end);
            $count = $orders->count();
            $spend = $orders->sum('grand_total');

            return ['customer' => $orders->sortByDesc('paid_at')->first()->customer_name, 'type' => $orders->first()->buyer, 'orders' => $count, 'revenue' => $spend, 'avg_order' => $orders->avg('grand_total'), 'last_purchase' => $last->toDateString(), 'recency' => $days, 'segment' => match (true) {
                $days >= 90 => 'Lost',$days >= 45 => 'At risk',$count >= 3 && $spend >= $median => 'Champions',$count >= 3 => 'Loyal',$count >= 2 => 'Potential loyalists',default => 'New / single'
            }, '_customer' => $id];
        })->sortByDesc('revenue');
        $n = $buyers->count();
        $new = $buyers->where('type', 'New')->count();
        $this->panel('Customer value', 'facts', [
            ['metric' => 'Paying customers', 'value' => $n], ['metric' => 'New customers', 'value' => $new], ['metric' => 'Returning customers', 'value' => $n - $new],
            ['metric' => 'Repeat purchase rate', 'value' => $this->pct($buyers->where('orders', '>', 1)->count(), $n), 'unit' => '%'],
            ['metric' => 'Spend per buyer', 'value' => $buyers->avg('revenue'), 'unit' => 'Rp'], ['metric' => 'Orders per buyer', 'value' => $buyers->avg('orders')],
        ], 'New = first paid order in this window · repeat = 2+ orders in this window');
        $this->panel('Purchase frequency', 'bars', $buyers->groupBy(fn ($b) => match (true) {
            $b['orders'] <= 3 => (string) $b['orders'],$b['orders'] <= 5 => '4–5',$b['orders'] <= 10 => '6–10',default => '11+'
        })->sortKeys(SORT_NATURAL)->map(fn ($g, $k) => ['purchases' => (string) $k, 'buyers' => $g->count()]));
        $this->panel('New vs. returning', 'stack', $this->paid->whereNotNull('user_id')->groupBy(fn ($o) => $this->bucket($o->paid))->sortKeys()->map(function ($orders, $period) {
            $ids = $orders->pluck('user_id')->unique();
            $new = $ids->filter(fn ($id) => $this->bucket($this->date($this->first[$id])) === $period)->count();

            return ['period' => $period, 'new' => $new, 'returning' => $ids->count() - $new];
        }), 'Distinct buyers per interval · first purchase vs. existing');
        $this->panel('RFM segments', 'donut', $buyers->groupBy('segment')->map(fn ($g, $key) => ['segment' => $key, 'buyers' => $g->count(), 'revenue' => $g->sum('revenue')]), 'Recency, frequency and spend · selected period');
        $this->panel('Customer ranking', 'table', $buyers, 'Click a customer for details · recency in days · at risk after 45 days, lost after 90 within this range');
        $cohorts = [];
        foreach ($groups->groupBy(fn ($g, $id) => $this->date($this->first[$id])->format('Y-m'), true) as $month => $members) {
            if ($month < $this->start->format('Y-m')) {
                continue;
            }
            $row = ['cohort' => $month.' ('.$members->count().')'];
            for ($i = 0; $i < 12; $i++) {
                $key = Date::parse($month.'-01')->addMonths($i)->format('Y-m');
                $row['M'.$i] = $key > $this->end->format('Y-m') ? null : $this->pct($members->filter(fn ($g) => $g->contains(fn ($o) => $o->paid->format('Y-m') === $key))->count(), $members->count());
            }
            $cohorts[] = $row;
        }
        $this->panel('Monthly retention', 'heat', $cohorts, 'Share of first-month buyers active again (%) · first 12 months · partial months included');
    }

    private function geography(): void
    {
        $cities = $this->places('city');
        $provinces = $this->places('province');
        $this->panel('Sales distribution', 'map', $cities, 'City centers only · unmapped destinations remain in the table');
        $this->panel('Top buying cities', 'bars', $cities);
        $this->panel('Sales by province', 'bars', $provinces);
        $this->panel('Regional performance', 'table', $provinces);
        $this->panel('City preferences & shipping', 'table', $cities, 'Top choices by units · average delivery in hours · shipping as % of product subtotal');
    }

    private function inventoryRows(): Collection
    {
        $sales = $this->lines->groupBy('_id');
        $parents = $this->lines->groupBy('product')->map->sum('units');

        return $this->stock->map(function ($v, $id) use ($sales, $parents) {
            $sold = $sales->get($id, collect());
            $units = $sold->sum('units');
            $daily = $units / $this->days;
            $stock = $v['available'];
            $days = $daily ? $stock / $daily : null;

            return ['variant' => $v['variant'], 'product' => $v['product'], 'capacity' => $v['capacity'], 'color' => $v['color'], 'stock' => $v['stock'], 'reserved' => $v['reserved'], 'available' => $stock, 'units' => $units, 'sales' => $sold->sum('sales'), 'share' => $this->pct($units, $parents->get($v['product'])), 'daily' => $daily, 'days_left' => $days, 'restock' => max(0, ceil($daily * 30) - $stock), 'forecast' => ceil($daily * 30), 'status' => match (true) {
                ! $stock => 'Out of stock',$days !== null && $days <= 7 => 'Critical',$stock <= 5 || ($days !== null && $days < 15) => 'Low stock',! $daily => 'No sales',$days > 60 => 'Overstock',default => 'Healthy'
            }, '_image' => $v['_image']];
        })->sortByDesc('restock');
    }

    private function inventory(): void
    {
        $rows = $this->inventoryRows();
        $this->panel('Inventory now', 'facts', [
            ['metric' => 'Physical stock', 'value' => $rows->sum('stock')], ['metric' => 'Available', 'value' => $rows->sum('available')], ['metric' => 'Reserved', 'value' => $rows->sum('reserved')],
            ['metric' => 'Low (1–5 units)', 'value' => $rows->whereBetween('available', [1, 5])->count()], ['metric' => 'Out of stock', 'value' => $rows->where('available', 0)->count()],
            ['metric' => 'Products without sales', 'value' => $rows->groupBy('product')->filter(fn ($group) => ! $group->sum('units'))->count()],
        ], 'Active SKUs · live stock across channels');
        $costs = DB::table('variant_costs')->whereIn('variant_id', $this->stock->keys())->pluck('cost', 'variant_id');
        $this->panel('Inventory valuation', 'facts', [
            ['metric' => 'SKUs with costs', 'value' => $costs->count()],
            ['metric' => 'SKUs missing costs', 'value' => $rows->count() - $costs->count()],
            ['metric' => 'Valued stock', 'value' => $costs->count() ? $costs->map(fn ($price, $id) => $this->stock[$id]['stock'] * $price)->sum() : null, 'unit' => 'Rp'],
        ], 'Physical units with recorded costs only');
        $this->panel('Stock health', 'donut', $rows->groupBy('status')->map(fn ($g, $key) => ['status' => $key, 'skus' => $g->count()]));
        $this->panel('Restock priorities & demand forecast', 'table', $rows, 'Forecast = 30 days at the selected daily rate · restock excludes available units · no lead time or stockout adjustment');
        $total = $rows->sum('sales');
        $sum = 0;
        $abc = $rows->sortByDesc('sales')->map(function ($r) use (&$sum, $total) {
            $before = $this->pct($sum, $total);
            $sum += $r['sales'];

            return ['variant' => $r['variant'], 'sales' => $r['sales'], 'cumulative' => $this->pct($sum, $total), 'class' => ! $r['sales'] ? 'C' : ($before < 80 ? 'A' : ($before < 95 ? 'B' : 'C'))];
        });
        $this->panel('ABC contribution', 'pareto', $abc, 'SKU revenue · cumulative thresholds 80% / 95%');
        $logs = DB::table('stock_logs')->whereIn('product_variant_id', $this->stock->keys())->where('created_at', '>=', $this->start->utc())->where('created_at', '<', $this->end->addDay()->utc())->get(['created_at', 'type', 'stock_before', 'stock_after']);
        $this->panel('Physical movements', 'lines', $logs->groupBy(fn ($r) => $this->bucket($this->date($r->created_at)))->sortKeys()->map(fn ($group, $date) => [
            'date' => $date,
            'inbound' => $group->sum(fn ($l) => max(0, $l->stock_after - $l->stock_before)),
            'outbound' => $group->sum(fn ($l) => max(0, $l->stock_before - $l->stock_after)),
        ]), 'Inventory log · all sources');
        $units = $this->history->groupBy('order')->map->sum('units');
        $this->panel('Reservation lifecycle', 'bars', collect(['Reserved' => 'stock_reserved_at', 'Released' => 'stock_released_at', 'Finalized' => 'stock_finalized_at'])->map(fn ($field, $label) => [
            'stage' => $label,
            'units' => $this->orders->filter(fn ($o) => $o->$field)->sum(fn ($o) => $units->get($o->id, 0)),
        ]), 'Orders created in period · stages can overlap');
        $this->panel('Stock movements', 'table', $logs->groupBy(fn ($r) => $this->bucket($this->date($r->created_at)).' · '.$r->type)->sortKeysDesc()->map(fn ($group, $key) => ['period_and_type' => $key, 'entries' => $group->count(), 'in' => $group->sum(fn ($l) => max(0, $l->stock_after - $l->stock_before)), 'out' => $group->sum(fn ($l) => max(0, $l->stock_before - $l->stock_after))]), 'Physical changes only · all sources');
    }

    private function marketing(): void
    {
        $p = $this->paid;
        $vouchers = DB::table('vouchers')->get()->keyBy('code');
        $this->panel('Voucher performance', 'table', $p->whereNotNull('voucher_code')->groupBy('voucher_code')->map(function ($g, $code) use ($vouchers, $p) {
            $v = $vouchers->get($code);

            return ['voucher' => $code, 'orders' => $g->count(), 'share' => $this->pct($g->count(), $p->count()), 'discount' => $g->sum('discount_amount'), 'avg_discount' => $g->avg('discount_amount'), 'sales' => $g->sum('subtotal'), 'avg_order' => $g->avg('grand_total'), 'used_now' => $v?->used_count, 'remaining' => $v?->usage_limit === null ? null : max(0, $v->usage_limit - $v->used_count)];
        }), 'Usage and remaining quota are current, including reservations');
        $this->panel('Voucher comparison', 'columns', $p->groupBy(fn ($o) => $o->voucher_code ? 'Voucher' : 'No voucher')->map(function ($g, $label) {
            $buyers = $g->whereNotNull('user_id')->groupBy('user_id');

            return ['group' => $label, 'revenue' => $g->sum('grand_total'), 'orders' => $g->count(), 'avg_order' => $g->avg('grand_total'), 'units_per_order' => $this->lines->whereIn('order', $g->pluck('id'))->sum('units') / $g->count(), 'repeat' => $this->pct($buyers->filter(fn ($b) => $b->count() > 1)->count(), $buyers->count())];
        }));
        $stock = $this->stock->groupBy('_product');
        $ids = $stock->keys();
        $sales = $this->lines->groupBy('_product');
        $history = DB::table('flash_sale_history as h')->join('products as p', 'p.id', '=', 'h.product_id')->whereIn('h.product_id', $ids)->where('started_at', '<', $this->end->addDay()->utc())->where(fn ($q) => $q->whereNull('ended_at')->orWhere('ended_at', '>=', $this->start->utc()))->orderByDesc('started_at')->get(['h.*', 'p.name']);
        $this->panel('Flash Sale ranking', 'bars', $this->lines->whereStrict('flash', true)->groupBy('product')->map(fn ($g, $name) => ['product' => $name, ...$this->totals($g), 'share' => $this->pct($g->sum('sales'), $this->lines->sum('sales'))])->sortByDesc('units'), 'Confirmed by checkout snapshots only');
        $this->panel('Flash Sale periods', 'table', $history->map(function ($h) use ($sales, $stock) {
            $items = $sales->get($h->product_id, collect());
            $before = $items->filter(fn ($i) => $this->paid[$i['order']]->created_at < $h->started_at);
            $after = $items->filter(fn ($i) => $h->ended_at && $this->paid[$i['order']]->created_at >= $h->ended_at);
            $during = $items->filter(fn ($i) => $this->paid[$i['order']]->created_at >= $h->started_at && (! $h->ended_at || $this->paid[$i['order']]->created_at < $h->ended_at));

            return ['product' => $h->name, 'start' => $this->date($h->started_at)->format('d M Y H:i'), 'end' => $h->ended_at ? $this->date($h->ended_at)->format('d M Y H:i') : 'Ongoing', 'price' => $h->price === null ? null : (float) $h->price, 'before' => $before->sum('units'), 'during' => $during->sum('units'), 'after' => $h->ended_at ? $after->sum('units') : null, 'sales' => $during->sum('sales'), 'share' => $this->pct($during->sum('sales'), $this->lines->sum('sales')), 'available' => $stock[$h->product_id]->sum('available')];
        }), 'Units by checkout time within selected paid orders · history begins with recorded membership');
        $wishes = DB::table('wishlists')->whereIn('product_id', $ids)->selectRaw('product_id,count(*) as n')->groupBy('product_id')->pluck('n', 'product_id');
        $carts = DB::table('cart_items')->whereIn('product_variant_id', $this->stock->keys())->get(['cart_id', 'product_id', 'quantity', 'price_snapshot', 'updated_at']);
        $this->panel('Wishlist vs. sales', 'bars', $wishes->map(fn ($n, $id) => ['product' => $stock[$id]->first()['product'], 'wishes' => $n, 'units' => $sales->get($id, collect())->sum('units'), 'available' => $stock[$id]->sum('available')])->sortByDesc('wishes'), 'Current wishlists · all sources');
        $this->panel('Active carts', 'facts', [
            ['metric' => 'Carts with items', 'value' => $carts->pluck('cart_id')->unique()->count()],
            ['metric' => 'Potential value', 'value' => $carts->sum(fn ($c) => $c->quantity * $c->price_snapshot), 'unit' => 'Rp'],
            ['metric' => 'Average units', 'value' => $carts->groupBy('cart_id')->map->sum('quantity')->avg()],
            ['metric' => 'Idle over 7 days', 'value' => $carts->groupBy('cart_id')->filter(fn ($g) => $g->max('updated_at') < now()->subDays(7))->count()],
        ], 'Current cart contents · all sources');
        $this->panel('Wishlist categories', 'bars', $wishes->groupBy(fn ($n, $id) => $stock[$id]->first()['category'])->map(fn ($group, $category) => ['category' => $category, 'wishes' => $group->sum()])->sortByDesc('wishes'), 'Current selections · all sources');
        $this->panel('Most added products', 'table', $carts->groupBy('product_id')->map(fn ($g, $id) => ['product' => $stock[$id]->first()['product'], 'units' => $g->sum('quantity'), 'carts' => $g->pluck('cart_id')->unique()->count(), 'amount' => $g->sum(fn ($c) => $c->quantity * $c->price_snapshot)])->sortByDesc('units'), 'Active carts now');
        $this->panel('Unit costs', 'table', DB::table('variant_costs')->whereIn('variant_id', $this->catalog->keys())->get()->map(fn ($r) => ['variant' => $this->catalog[$r->variant_id]['variant'], 'cost' => (float) $r->cost]), 'Current input · applied to new checkouts only');
        if ($this->filters['source'] === 'Demo') {
            $this->panel('Traffic & campaigns', 'table', [], 'Choose Live or All for storefront tracking and advertising costs.');

            return;
        }
        $events = DB::table('store_events')->where('created_at', '>=', $this->start->utc())->where('created_at', '<', $this->end->addDay()->utc())->orderBy('id')->get();
        $sessions = $events->groupBy('visit_key');
        $paid = $this->paid->pluck('visit_key')->filter()->unique()->flip();
        $views = $events->where('event', 'detail')->whereNotNull('product_id')->countBy('product_id');
        $this->panel('Product views', 'table', DB::table('products')->whereIn('id', $views->keys())->get(['id', 'name'])->map(fn ($v) => ['product' => $v->name, 'views' => $views[$v->id], 'units' => $sales->get($v->id, collect())->sum('units')])->sortByDesc('views'), 'Storefront views in period · selected sales');
        $visits = $sessions->filter(fn ($g) => $g->contains(fn ($e) => ! in_array($e->event, ['wishlist.store', 'cart.add-product-variant'])));
        $funnel = ['Visits' => $visits->count()];
        $stage = $visits;
        foreach (['Product view' => 'detail', 'Add to cart' => 'cart.add-product-variant', 'Checkout' => 'checkout'] as $name => $event) {
            $stage = $stage->map(function ($g) use ($event) {
                $next = $g->firstWhere('event', $event);

                return $next ? $g->filter(fn ($e) => $e->id > $next->id) : null;
            })->filter(fn ($v) => $v !== null);
            $funnel[$name] = $stage->count();
        }
        $funnel['Paid'] = $stage->intersectByKeys($paid)->count();
        $this->panel('Conversion funnel', 'bars', collect($funnel)->map(fn ($n, $step) => ['step' => $step, 'sessions' => $n, 'share' => $this->pct($n, $visits->count())]), 'Live sessions with sequential steps · same-session paid orders');
        $cartVisits = $sessions->filter(fn ($g) => $g->contains('event', 'cart.add-product-variant') && $g->last()->created_at < now()->subDay());
        $this->panel('Store activity', 'facts', [
            ['metric' => 'Page views', 'value' => $events->whereNotIn('event', ['wishlist.store', 'cart.add-product-variant'])->count()],
            ['metric' => 'Product views', 'value' => $events->where('event', 'detail')->count()],
            ['metric' => 'Wishlist additions', 'value' => $events->where('event', 'wishlist.store')->count()],
            ['metric' => 'Purchase conversion', 'value' => $this->pct($visits->intersectByKeys($paid)->count(), $visits->count()), 'unit' => '%'],
            ['metric' => 'Cart abandonment', 'value' => $this->pct($cartVisits->diffKeys($paid)->count(), $cartVisits->count()), 'unit' => '%'],
        ], 'Live site · idle cart sessions after 24h without matching payment · estimates');
        $this->panel('Search queries', 'table', $events->whereNotNull('term')->groupBy('term')->map(fn ($g, $key) => ['term' => $key, 'searches' => $g->count(), 'zero_results' => $g->where('results', 0)->count()])->sortByDesc('searches'), 'Live storefront searches');
        $spend = DB::table('campaign_spend')->whereBetween('day', [$this->filters['from'], $this->filters['to']])->get();
        $ads = $p->whereNotNull('campaign')->groupBy('campaign');
        $this->panel('Advertising return', 'table', $spend->pluck('campaign')->concat($ads->keys())->unique()->map(function ($key) use ($ads, $spend) {
            $g = $ads->get($key, collect());
            $amount = $spend->where('campaign', $key)->sum('amount');
            $new = $g->filter(fn ($o) => $o->paid_at === $this->first->get($o->user_id))->pluck('user_id')->unique()->count();
            $items = $this->lines->whereIn('order', $g->pluck('id'));
            $profit = $items->whereNull('cost')->isEmpty() ? $items->sum('sales') - $items->sum('discount') - $items->sum('cost') : null;

            return ['campaign' => $key, 'spend' => $spend->contains('campaign', $key) ? $amount : null, 'orders' => $g->count(), 'new_buyers' => $new, 'sales' => $items->sum('sales'), 'cac' => $amount && $new ? $amount / $new : null, 'roas' => $amount ? ($items->sum('sales') - $items->sum('discount')) / $amount : null, 'roi' => $profit !== null ? $this->pct($profit - $amount, $amount) : null];
        }), 'Last utm_campaign in session · full daily spend · ROI requires cost snapshots');
        $this->panel('Daily campaign inputs', 'table', $spend->map(fn ($r) => ['day' => $r->day, 'campaign' => $r->campaign, 'amount' => (float) $r->amount]));
    }

    private function durations(Collection $group, string $start, string $end): Collection
    {
        return $group->filter(fn ($o) => $o->$start && $o->$end && $o->$end >= $o->$start)->map(fn ($o) => $this->date($o->$start)->diffInMinutes($this->date($o->$end)) / 60)->sort()->values();
    }

    private function operations(): void
    {
        $orders = $this->orders;
        $n = $orders->count();
        $rates = fn ($field) => $orders->groupBy(fn ($o) => $o->$field ?: 'Unknown')->map(fn ($g, $label) => ['status' => str($label)->headline()->toString(), 'orders' => $g->count(), 'share' => $this->pct($g->count(), $n), 'amount' => $g->sum('grand_total')])->sortByDesc('orders');
        $this->panel('Payment outcomes', 'donut', $rates('payment_status'), 'Order creation date · amounts are order values, not refund amounts');
        $this->panel('Payment methods', 'bars', $orders->groupBy(fn ($o) => $o->method ?: 'Unknown')->map(fn ($g, $label) => ['method' => $label, 'orders' => $g->count(), 'paid' => $g->where('payment_status', 'paid')->count(), 'revenue' => $g->where('payment_status', 'paid')->sum('grand_total')]));
        $this->panel('Payment trend', 'stack', $orders->groupBy(fn ($o) => $this->bucket($o->created))->sortKeys()->map(fn ($g, $day) => ['date' => $day, 'paid' => $g->where('payment_status', 'paid')->count(), 'pending' => $g->where('payment_status', 'pending')->count(), 'expired' => $g->where('payment_status', 'expired')->count(), 'other' => $g->whereNotIn('payment_status', ['paid', 'pending', 'expired'])->count()]));
        $cancel = $orders->where('order_status', 'cancelled');
        $this->panel('Order outcomes', 'facts', [
            ['metric' => 'Orders placed', 'value' => $n], ['metric' => 'Paid', 'value' => $this->pct($orders->where('payment_status', 'paid')->count(), $n), 'unit' => '%'],
            ['metric' => 'Unpaid value', 'value' => $orders->whereIn('payment_status', ['pending', 'expired', 'failed', 'cancelled'])->sum('grand_total'), 'unit' => 'Rp'],
            ['metric' => 'Cancelled orders', 'value' => $cancel->count()], ['metric' => 'Cancelled value', 'value' => $cancel->sum('grand_total'), 'unit' => 'Rp'],
            ['metric' => 'Cancellation rate', 'value' => $this->pct($cancel->count(), $n), 'unit' => '%'],
        ], 'Orders placed in period · cancellations exclude expired payments');
        $rows = [];
        foreach (['Payment' => ['created_at', 'paid_at'], 'Processing' => ['paid_at', 'shipped_at'], 'Delivery' => ['shipped_at', 'delivered_at'], 'Completion' => ['delivered_at', 'completed_at'], 'End to end' => ['created_at', 'delivered_at']] as $key => [$start,$end]) {
            $times = $this->durations($orders, $start, $end);
            $rows[] = ['stage' => $key, 'hours' => $times->avg(), 'median' => $times->median(), 'p90' => $times->get((int) ceil($times->count() * .9) - 1), 'orders' => $times->count()];
        }
        $this->panel('Fulfillment time', 'bars', $rows, 'Hours · median and 90th percentile in detail');
        $issues = $orders->filter(fn ($o) => in_array($o->shipping, ShippingStatus::issueValues()));
        $this->panel('Courier performance', 'table', $orders->whereNotNull('courier')->groupBy('courier')->map(function ($g, $key) use ($issues) {
            $delivered = $g->whereNotNull('delivered_at')->count();

            return ['courier' => $key, 'shipments' => $g->count(), 'delivered' => $delivered, 'hours' => $this->durations($g, 'shipped_at', 'delivered_at')->avg(), 'issues' => $g->intersectByKeys($issues)->count(), 'delivery_rate' => $this->pct($delivered, $g->count())];
        }), 'Delivered share includes in-progress shipments in denominator');
        $this->panel('Shipping issues', 'table', $issues->groupBy(fn ($o) => implode('|', [$this->bucket($o->created), $o->city, $o->courier, $o->shipping]))->map(fn ($g) => ['period' => $this->bucket($g->first()->created), 'city' => $g->first()->city, 'courier' => $g->first()->courier, 'status' => $g->first()->shipping, 'orders' => $g->count()]));
        $this->panel('Refunded orders', 'table', $orders->whereIn('payment_status', ['refunded', 'partially_refunded'])->groupBy('payment_status')->map(fn ($g, $type) => ['status' => $type, 'orders' => $g->count(), 'original_value' => $g->sum('grand_total')]), 'Original order value · refunded amount not tracked');
        $this->panel('Cancelled by city', 'bars', $cancel->groupBy('city')->map(fn ($g, $city) => ['city' => $city, 'orders' => $g->count(), 'amount' => $g->sum('grand_total')]));
        $this->panel('Cancelled products', 'bars', $this->history->filter(fn ($r) => $cancel->has($r['order']))->groupBy('product')->map(fn ($g, $name) => ['product' => $name, ...$this->totals($g)]));
    }
}
