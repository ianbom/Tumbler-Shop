<?php

namespace App\Http\Requests\Admin;

use App\Models\FlashSale;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class FlashSaleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'admin' && $this->user()->is_active;
    }

    public function rules(): array
    {
        return $this->isMethod('post') ? [
            'product_ids' => ['required', 'array', 'list'],
            'product_ids.*' => ['required', 'integer', 'distinct'],
        ] : [
            'product_id' => ['required', 'integer'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $field = $this->isMethod('post') ? 'product_ids' : 'product_id';
            $ids = (array) $this->input($field);
            if (FlashSale::availableProducts()->whereKey($ids)->count() !== count($ids)) {
                $validator->errors()->add($field, 'Produk sudah terdaftar atau tidak tersedia untuk Flash Sale.');
            }
        }];
    }
}
