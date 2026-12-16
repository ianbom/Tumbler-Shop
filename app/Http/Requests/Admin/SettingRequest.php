<?php

namespace App\Http\Requests\Admin;

use App\Services\Settings\SiteSettingService;
use Illuminate\Foundation\Http\FormRequest;

class SettingRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $this->replace(SiteSettingService::canonicalize($this->all()));
    }

    public function authorize(): bool
    {
        return $this->user()?->role === 'admin' && (bool) $this->user()?->is_active;
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        return [
            'store_name' => ['nullable', 'string', 'max:150'],
            'store_email' => ['nullable', 'email', 'max:191'],
            'store_phone' => ['nullable', 'string', 'max:30'],
            'store_address' => ['nullable', 'string', 'max:2000'],
            'instagram_url' => ['nullable', 'url:http,https', 'max:255'],
            'tiktok_url' => ['nullable', 'url:http,https', 'max:255'],
            'footer_text' => ['nullable', 'string', 'max:500'],
            'store_latitude' => ['required_with:store_longitude', 'nullable', 'numeric', 'between:-90,90'],
            'store_longitude' => ['required_with:store_latitude', 'nullable', 'numeric', 'between:-180,180'],
            'contact_maps_url' => ['nullable', 'url:http,https', 'max:255'],
            'business_hours' => ['nullable', 'string', 'max:255'],
            'payment_expiry_duration' => ['sometimes', 'required', 'integer', 'min:1', 'max:10080'],
            'payment_service_fee' => ['sometimes', 'required', 'numeric', 'decimal:0,2', 'min:0', 'max:9999999999999.99'],
            'origin_province' => ['nullable', 'string', 'max:100'],
            'origin_city' => ['nullable', 'string', 'max:100'],
            'origin_district' => ['nullable', 'string', 'max:100'],
            'store_postal_code' => ['nullable', 'string', 'regex:/^[0-9]{5}$/D'],
            'origin_note' => ['nullable', 'string', 'max:255'],
            'shipping_couriers' => ['nullable', 'string', 'max:255'],
        ];
    }
}
