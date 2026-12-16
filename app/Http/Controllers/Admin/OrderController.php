<?php

namespace App\Http\Controllers\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\OrderNoteRequest;
use App\Http\Requests\Admin\OrderStatusRequest;
use App\Models\Order;
use App\Services\Admin\OrderManagementService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Validation\Rule;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class OrderController extends Controller
{
    public function index(Request $request, OrderManagementService $orders): Response|StreamedResponse
    {
        $filters = $request->validate([
            'search' => 'nullable|string|max:200',
            'status' => ['nullable', Rule::enum(OrderStatus::class)],
            'payment' => 'exclude_unless:export,1|nullable|in:Paid,Unpaid',
            'sort' => 'sometimes|in:id,product,date,price,amount,payment,status',
            'direction' => 'sometimes|in:asc,desc',
            'period' => 'sometimes|in:Week,Month,Year',
            'per_page' => 'sometimes|integer|in:5,10,20',
            'page' => 'sometimes|integer|min:1|max:10000000',
        ]) + [
            'search' => null, 'status' => null, 'payment' => null, 'sort' => 'date',
            'direction' => 'desc', 'period' => 'Week', 'per_page' => 10,
        ];
        $query = $orders->listing($filters);

        if ($request->boolean('export')) {
            $selection = $request->validate(['ids' => 'sometimes|array|max:20', 'ids.*' => 'integer|min:1']);
            if (isset($selection['ids'])) {
                $query->whereKey($selection['ids']);
            }

            return response()->streamDownload(function () use ($query, $orders) {
                $file = fopen('php://output', 'w');
                $columns = ['id', 'product', 'date', 'price', 'amount', 'payment', 'status'];
                fputcsv($file, $columns, escape: '');
                foreach ($query->lazy() as $order) {
                    $row = $orders->listRow($order);
                    fputcsv($file, array_map(fn ($key) => preg_replace('/^[\s=+@-]/', "'$0", (string) $row[$key]), $columns), escape: '');
                }
                fclose($file);
            }, 'orders.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
        }

        return inertia('admin/orders/index', [
            'filters' => Arr::except($filters, ['payment']),
            'orderStatuses' => OrderStatus::values(),
            'stats' => fn () => $orders->metrics($filters['period']),
            'orders' => fn () => $query->paginate((int) $filters['per_page'])->through($orders->listRow(...)),
        ]);
    }

    public function show(Order $order, OrderManagementService $orders): Response
    {
        $detail = $orders->detailData($order)['order'];

        return inertia('admin/orders/show', [
            'order' => Arr::only($detail, [
                'order_number', 'created_at', 'order_status', 'payment_status', 'shipping_status',
                'customer_name', 'customer_email', 'customer_phone', 'subtotal', 'discount_amount',
                'shipping_cost', 'service_fee', 'grand_total', 'notes', 'items', 'status_history',
                'paid_at', 'no_return_refund_agreed_at', 'cancelled_at', 'allowedStatuses',
                'completed_at', 'shipped_at', 'delivered_at', 'shipment_cancelled_at',
                'payment_logs', 'trackings', 'shipping_issue', 'address', 'voucher_code', 'courier', 'waybill_id',
            ]),
            'previous' => Order::where('id', '<', $order->id)->max('id'),
            'next' => Order::where('id', '>', $order->id)->min('id'),
        ]);
    }

    public function updateStatus(OrderStatusRequest $request, Order $order, OrderManagementService $orders): RedirectResponse
    {
        $orders->updateStatus($order, $request->string('status')->toString(), $request->validated('reason'));

        return back()->with('success', 'Order status berhasil diperbarui.');
    }

    public function updateNotes(OrderNoteRequest $request, Order $order, OrderManagementService $orders): RedirectResponse
    {
        $validated = $request->validated();

        $orders->updateNotes($order, $validated['notes'] ?? null);

        return back()->with('success', 'Internal note berhasil disimpan.');
    }
}
