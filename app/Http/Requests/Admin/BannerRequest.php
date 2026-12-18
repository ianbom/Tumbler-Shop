<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class BannerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'admin' && (bool) $this->user()?->is_active;
    }

    /**
     * @return array<string, list<mixed>>
     */
    public function rules(): array
    {
        $banner = $this->route('banner');

        return [
            'title' => ['required', 'string', 'max:180'],
            'image_desktop' => [$banner ? 'nullable' : 'required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'button_url' => ['nullable', 'string', 'max:2048', 'regex:~^(?:/(?![/\\\\])[^\\s\\\\]*|https?://[^/\\s\\\\]+[^\\s\\\\]*)$~i'],
            'sort_order' => ['required', 'integer', 'min:0', 'max:2147483647'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
