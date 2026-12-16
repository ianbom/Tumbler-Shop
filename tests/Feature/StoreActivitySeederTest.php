<?php

use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\User;
use App\Services\Admin\DashboardService;
use Database\Seeders\ProductSeeder;
use Database\Seeders\StoreActivitySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;

uses(RefreshDatabase::class);

it('builds a consistent local purchase history once without contacting providers or consuming stock', function () {
    $this->travelTo(now()->startOfDay()->addMinutes(8));
    Queue::fake();
    Mail::fake();
    Http::preventStrayRequests();
    $this->seed(ProductSeeder::class);
    $inventory = fn () => ProductVariant::orderBy('id')->get(['id', 'stock', 'reserved_stock'])->toArray();
    $before = $inventory();
    $this->seed(StoreActivitySeeder::class);
    $orders = Order::with(['items', 'payment.logs', 'shipment.trackings', 'address', 'customerAddress', 'user'])->get();
    $users = User::count();
    expect($orders->count())->toBeGreaterThan(200)->and($users)->toBeGreaterThan(60);
    $logs = DB::table('stock_logs')->orderBy('created_at')->get();
    $byOrder = $logs->groupBy('reference_id');
    foreach ($orders as $order) {
        $paid = $order->payment_status === 'paid';
        expect($order->customerAddress->user_id)->toBe($order->user_id)
            ->and($order->address->full_address)->toBe($order->customerAddress->full_address)
            ->and($order->created_at->gte($order->user->created_at))->toBeTrue()
            ->and($order->items->sum('subtotal'))->toEqual($order->subtotal)
            ->and($order->grand_total)->toEqual(round($order->subtotal + $order->shipping_cost + $order->service_fee - $order->discount_amount))
            ->and($order->payment->gross_amount)->toBe($order->grand_total)
            ->and($order->payment->transaction_status)->toBe($paid ? 'success' : 'expired')
            ->and($order->payment->logs)->toHaveCount(1)
            ->and($order->stock_finalized_at)->toEqual($order->payment->paid_at)
            ->and($order->stock_released_at)->toEqual($order->payment->expired_at)
            ->and($order->shipping_status)->toBe($order->shipment->shipping_status)
            ->and($order->shipping_cost)->toBe($order->shipment->shipping_cost)
            ->and($order->updated_at->isFuture())->toBeFalse()
            ->and($byOrder->get($order->id, collect())->sum('quantity'))->toBe($paid ? -$order->items->sum('quantity') : 0);
        if ($order->shipment->shipped_at) {
            expect($order->shipment->trackings->sortBy('happened_at')->last()->status)->toBe($order->shipping_status)
                ->and($order->shipment->shipped_at->gt($order->paid_at))->toBeTrue();
        }
        if ($order->completed_at) {
            expect($order->completed_at->gt($order->shipment->delivered_at))->toBeTrue();
        }
    }
    $variants = ProductVariant::all()->keyBy('id');
    foreach ($logs->groupBy('product_variant_id') as $id => $history) {
        $balance = $history->first()->stock_before;
        foreach ($history as $entry) {
            expect($entry->stock_before)->toBe($balance);
            $balance += $entry->quantity;
        }
        expect($balance)->toBe($variants[$id]->stock);
    }
    $dashboard = app(DashboardService::class)->overview(Request::create('/admin/dashboard'));
    expect($dashboard['revenue'])->toBeGreaterThan(0)->and($orders->contains('order_status', 'shipment_problem'))->toBeTrue()
        ->and($dashboard['best'])->not->toBeEmpty();
    $this->seed(StoreActivitySeeder::class);
    expect(Order::count())->toBe($orders->count())->and(User::count())->toBe($users)->and($inventory())->toBe($before);
    Queue::assertNothingPushed();
    Mail::assertNothingSent();
    Http::assertNothingSent();
});

it('rejects demo data outside local and testing', function () {
    app()->detectEnvironment(fn () => 'staging');
    expect(fn () => $this->seed(StoreActivitySeeder::class))->toThrow(RuntimeException::class, 'restricted');
    expect(Order::count())->toBe(0);
});
