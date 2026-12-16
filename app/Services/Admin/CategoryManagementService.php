<?php

namespace App\Services\Admin;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class CategoryManagementService
{
    use ResolvesAdminPagination;
    use StoresUploadedFiles;

    public function indexData(Request $request): array
    {
        $filters = $request->validate([
            'search' => 'nullable|string|max:255',
            'availability' => 'nullable|in:active,inactive,empty',
            'sort' => 'sometimes|in:name,slug,products,status,position,created',
            'direction' => 'sometimes|in:asc,desc',
            'page' => 'sometimes|integer|min:1|max:10000000',
            'per_page' => 'sometimes|integer|in:5,10,20,50',
        ]);
        $search = $filters['search'] ?? '';
        $availability = $filters['availability'] ?? '';
        $sort = $filters['sort'] ?? 'position';
        $direction = $filters['direction'] ?? 'asc';
        $columns = ['name' => 'name', 'slug' => 'slug', 'products' => 'products_count', 'status' => 'is_active', 'position' => 'sort_order', 'created' => 'created_at'];

        return [
            'categories' => Category::query()
                ->with('parent:id,name')
                ->withCount('products')
                ->when($search !== '', fn ($query) => $query->where(fn ($query) => $query
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%")))
                ->when($availability === 'empty', fn ($query) => $query->doesntHave('products'))
                ->when(in_array($availability, ['active', 'inactive'], true), fn ($query) => $query->where('is_active', $availability === 'active'))
                ->orderBy($columns[$sort], $direction)->orderBy('id')
                ->paginate($this->catalogPerPage($request))
                ->withQueryString()
                ->through(fn (Category $category): array => $this->row($category)),
            'filters' => compact('search', 'availability', 'sort', 'direction'),
        ];
    }

    public function create(Request $request): Category
    {
        $category = new Category;
        $this->update($category, $request);

        return $category;
    }

    public function update(Category $category, Request $request): void
    {
        $data = $request->validated();
        unset($data['image']);
        $previous = $category->image_url;

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('images/categories', 'public');
            if (! $path) {
                throw ValidationException::withMessages(['image' => 'Could not save the category image.']);
            }
            $data['image_url'] = Storage::disk('public')->url($path);
        }

        $category->fill($data)->saveOrFail();

        if ($category->wasChanged('image_url')) {
            $this->deletePublicFile($previous);
        }
    }

    public function delete(Category $category): void
    {
        if ($category->products()->exists()) {
            throw ValidationException::withMessages([
                'category' => 'Category yang masih memiliki produk tidak boleh dihapus permanen.',
            ]);
        }

        $this->deletePublicFile($category->image_url);
        $category->delete();
    }

    public function row(Category $category): array
    {
        return [
            'id' => $category->id,
            'name' => $category->name,
            'slug' => $category->slug,
            'description' => $category->description,
            'parent' => $category->parent?->name,
            'sort_order' => $category->sort_order,
            'image_url' => $category->image_url,
            'is_active' => $category->is_active,
            'products_count' => $category->products_count,
            'created_at' => $category->created_at?->toFormattedDateString(),
        ];
    }
}
