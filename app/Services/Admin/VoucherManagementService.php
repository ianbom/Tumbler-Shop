<?php

namespace App\Services\Admin;

use App\Models\Voucher;
use Illuminate\Http\Request;

class VoucherManagementService
{
    use ResolvesAdminPagination;

    public function indexData(Request $request): array
    {
        $columns = [
            'name' => 'name', 'code' => 'code', 'type' => 'discount_type',
            'discount' => 'discount_value', 'minimum' => 'min_order_amount',
            'usage' => 'used_count', 'status' => 'is_active', 'created' => 'created_at',
        ];
        $sort = $request->string('sort')->toString();
        $filters = [
            'search' => $request->string('search')->toString(),
            'discount_type' => $request->string('discount_type')->toString(),
            'availability' => $request->string('availability', $request->string('is_active')->toString())->toString(),
            'sort' => isset($columns[$sort]) ? $sort : 'created',
            'direction' => $request->input('direction') === 'asc' ? 'asc' : 'desc',
        ];

        return [
            'stats' => Voucher::query()->selectRaw("
                COUNT(*) as total,
                COUNT(CASE WHEN is_active = true THEN 1 END) as active,
                COUNT(CASE WHEN discount_type = 'fixed' THEN 1 END) as fixed_count,
                COUNT(CASE WHEN discount_type = 'fixed' AND is_active = true THEN 1 END) as fixed_active,
                COUNT(CASE WHEN used_count > 0 THEN 1 END) as redeemed,
                COALESCE(SUM(used_count), 0) as uses
            ")->first()->toArray(),
            'vouchers' => Voucher::query()
                ->withCount(['orders as paid_orders_count' => fn ($query) => $query->where('payment_status', 'paid')])
                ->when($filters['search'] !== '', fn ($query) => $query->where(fn ($query) => $query
                    ->where('code', 'like', "%{$filters['search']}%")
                    ->orWhere('name', 'like', "%{$filters['search']}%")))
                ->when($filters['discount_type'] !== '', fn ($query) => $query->where('discount_type', $filters['discount_type']))
                ->when(in_array($filters['availability'], ['active', 'inactive'], true), fn ($query) => $query->where('is_active', $filters['availability'] === 'active'))
                ->orderBy($columns[$filters['sort']], $filters['direction'])
                ->orderByDesc('id')
                ->paginate($this->catalogPerPage($request))
                ->withQueryString()
                ->through(fn (Voucher $voucher): array => $this->row($voucher)),
            'filters' => $filters,
        ];
    }

    public function create(Request $request): Voucher
    {
        return Voucher::query()->create($this->payload($request, true));
    }

    public function update(Voucher $voucher, Request $request): void
    {
        $voucher->update($this->payload($request, false));
    }

    public function delete(Voucher $voucher): void
    {
        $voucher->delete();
    }

    public function row(Voucher $voucher): array
    {
        return [
            'id' => $voucher->id,
            'code' => $voucher->code,
            'name' => $voucher->name,
            'description' => $voucher->description,
            'discount_type' => $voucher->discount_type,
            'discount_value' => $voucher->discount_value,
            'max_discount' => $voucher->max_discount,
            'min_order_amount' => $voucher->min_order_amount,
            'usage_limit' => $voucher->usage_limit,
            'used_count' => $voucher->used_count,
            'paid_orders_count' => $voucher->paid_orders_count ?? 0,
            'is_active' => $voucher->is_active,
            'created_at' => $voucher->created_at?->toFormattedDateString(),
        ];
    }

    private function payload(Request $request, bool $defaultActive): array
    {
        $data = $request->validated();
        $data['is_active'] = $request->boolean('is_active', $defaultActive);

        return $data;
    }
}
