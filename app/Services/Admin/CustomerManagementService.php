<?php

namespace App\Services\Admin;

use App\Models\User;
use Illuminate\Http\Request;

class CustomerManagementService
{
    public function indexData(Request $request): array
    {
        $filters = $request->validate([
            'search' => 'nullable|string|max:255',
            'filter' => 'sometimes|in:All,Active,Inactive',
            'sort' => 'sometimes|in:id,name,phone,orders,spent,last',
            'direction' => 'sometimes|in:asc,desc',
            'page' => 'sometimes|integer|min:1|max:10000000',
        ]) + ['search' => null, 'filter' => 'All', 'sort' => 'id', 'direction' => 'desc'];
        $columns = ['id' => 'id', 'name' => 'name', 'phone' => 'phone', 'orders' => 'orders_count', 'spent' => 'total_spent', 'last' => 'last_order_at'];
        $customers = User::where('role', 'customer');
        $counts = (clone $customers)->selectRaw('count(*) as total, sum(case when is_active = ? then 1 else 0 end) as active, sum(case when created_at >= ? then 1 else 0 end) as recent', [true, today()->subDays(29)])->first();

        return [
            'stats' => [(int) $counts->total, (int) $counts->active, (int) $counts->recent],
            'filters' => $filters,
            'customers' => $customers
                ->select('id', 'name', 'phone', 'avatar_url', 'is_active')
                ->withCount('orders')
                ->withMax('orders as last_order_at', 'created_at')
                ->withCasts(['last_order_at' => 'datetime'])
                ->withSum(['orders as total_spent' => fn ($q) => $q->where('payment_status', 'paid')], 'grand_total')
                ->when(filled($filters['search']), function ($query) use ($filters) {
                    $term = '%'.$filters['search'].'%';
                    $query->where(fn ($q) => $q->where('name', 'like', $term)
                        ->orWhere('email', 'like', $term)->orWhere('phone', 'like', $term));
                })
                ->when($filters['filter'] !== 'All', fn ($q) => $q->where('is_active', $filters['filter'] === 'Active'))
                ->orderBy($columns[$filters['sort']], $filters['direction'])
                ->orderByDesc('id')
                ->paginate(10)->through(fn (User $customer) => $this->row($customer)),
        ];
    }

    public function detailData(User $customer): array
    {
        abort_unless($customer->role === 'customer', 404);

        $customer->load([
            'addresses' => fn ($query) => $query->latest(),
            'orders' => fn ($query) => $query->latest()->latest('id')->limit(20),
            'wishlists.product.primaryImage',
            'customerNotifications' => fn ($query) => $query->latest()->limit(20),
        ])->loadCount(['orders', 'orders as paid_orders' => fn ($q) => $q->where('payment_status', 'paid')])
            ->loadSum(['orders as total_spent' => fn ($query) => $query->where('payment_status', 'paid')], 'grand_total');

        return [
            'customer' => [
                ...$this->row($customer),
                'email' => $customer->email,
                'google_linked' => filled($customer->google_id),
                'registered_at' => $customer->created_at?->toFormattedDateString(),
                'paid_orders' => $customer->paid_orders,
                'last' => $customer->orders->first()?->created_at?->toFormattedDateString(),
                'addresses' => $customer->addresses->map(fn ($address): array => [
                    'id' => $address->id,
                    'label' => $address->label,
                    'recipient_name' => $address->recipient_name,
                    'recipient_phone' => $address->recipient_phone,
                    'province' => $address->province,
                    'city' => $address->city,
                    'district' => $address->district,
                    'postal_code' => $address->postal_code,
                    'full_address' => $address->full_address,
                    'is_default' => $address->is_default,
                ])->values(),
                'orders' => $customer->orders->map(fn ($order): array => [
                    'id' => $order->id,
                    'order_number' => $order->order_number,
                    'grand_total' => $order->grand_total,
                    'payment_status' => $order->payment_status,
                    'order_status' => $order->order_status,
                    'shipping_status' => $order->shipping_status,
                    'created_at' => $order->created_at?->toFormattedDateString(),
                ])->values(),
                'wishlists' => $customer->wishlists->map(fn ($wishlist): array => [
                    'id' => $wishlist->id,
                    'product_id' => $wishlist->product_id,
                    'product_name' => $wishlist->product?->name,
                    'product_image' => $wishlist->product?->primaryImage?->image_url,
                    'created_at' => $wishlist->created_at?->toFormattedDateString(),
                ])->values(),
                'notifications' => $customer->customerNotifications->map(fn ($notification): array => [
                    'id' => $notification->id,
                    'title' => $notification->title,
                    'type' => $notification->type,
                    'is_read' => $notification->is_read,
                    'created_at' => $notification->created_at?->toFormattedDateString(),
                ])->values(),
            ],
        ];
    }

    private function row(User $customer): array
    {
        return [
            'id' => $customer->id,
            'name' => $customer->name,
            'phone' => $customer->phone,
            'avatar_url' => $customer->avatar_url,
            'active' => $customer->is_active,
            'orders_count' => $customer->orders_count,
            'spent' => (float) $customer->total_spent,
            'last' => $customer->last_order_at?->toFormattedDateString(),
        ];
    }
}
