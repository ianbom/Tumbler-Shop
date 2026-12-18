<?php

namespace App\Services\Admin;

use App\Http\Requests\Admin\BannerRequest;
use App\Models\Banner;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Throwable;

class BannerManagementService
{
    use ResolvesAdminPagination;

    public function indexData(Request $request): array
    {
        $filters = $request->validate([
            'search' => 'nullable|string|max:180',
            'availability' => 'nullable|in:active,inactive',
            'sort' => 'sometimes|in:title,button_url,sort_order,is_active,created_at',
            'direction' => 'sometimes|in:asc,desc',
        ]);
        $filters['search'] ??= '';
        $filters['availability'] ??= '';
        $filters += ['sort' => 'sort_order', 'direction' => 'asc'];

        return [
            'filters' => $filters,
            'banners' => Banner::query()
                ->when($filters['search'] !== '', fn ($q) => $q->where('title', 'like', "%{$filters['search']}%"))
                ->when($filters['availability'] !== '', fn ($q) => $q->where('is_active', $filters['availability'] === 'active'))
                ->orderBy($filters['sort'], $filters['direction'])->latest('id')
                ->paginate($this->catalogPerPage($request))->withQueryString(),
        ];
    }

    public function save(Banner $banner, BannerRequest $request): void
    {
        $banner->fill($request->safe()->except('image_desktop'));
        $file = $request->file('image_desktop');
        if (! $file) {
            $banner->save();

            return;
        }

        $previous = $banner->image_desktop_url;
        $path = $file->store('images/banners', 'public');
        if (! $path) {
            throw ValidationException::withMessages(['image_desktop' => 'Image upload failed. Please try again.']);
        }
        $banner->image_desktop_url = '/storage/'.$path;
        try {
            $banner->save();
        } catch (Throwable $error) {
            Storage::disk('public')->delete($path);

            throw $error;
        }

        if ($previous && preg_match('~^/storage/images/banners/[a-zA-Z0-9]+\.(jpg|jpeg|png|webp)$~', $previous)
            && ! Banner::where('image_desktop_url', $previous)->exists()) {
            Storage::disk('public')->delete(substr($previous, strlen('/storage/')));
        }
    }
}
