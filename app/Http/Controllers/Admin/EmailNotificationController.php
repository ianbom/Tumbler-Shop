<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\EmailNotificationRequest;
use App\Models\EmailNotification;
use App\Services\Admin\ResolvesAdminPagination;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;

class EmailNotificationController extends Controller
{
    use ResolvesAdminPagination;

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => 'nullable|string|max:254',
            'availability' => 'nullable|in:active,inactive',
            'sort' => 'sometimes|in:email,is_active,created_at,updated_at',
            'direction' => 'sometimes|in:asc,desc',
            'page' => 'sometimes|integer|min:1|max:10000000',
            'per_page' => 'sometimes|integer|in:5,10,20,50',
        ]);
        $search = $filters['search'] ?? '';
        $availability = $filters['availability'] ?? '';
        $sort = $filters['sort'] ?? 'created_at';
        $direction = $filters['direction'] ?? 'desc';

        return inertia('admin/email-notifications/index', [
            'recipients' => EmailNotification::query()
                ->when($search !== '', fn ($query) => $query->where('email', 'like', "%{$search}%"))
                ->when($availability !== '', fn ($query) => $query->where('is_active', $availability === 'active'))
                ->orderBy($sort, $direction)->latest('id')
                ->paginate($this->catalogPerPage($request))->withQueryString(),
            'filters' => compact('search', 'availability', 'sort', 'direction'),
        ]);
    }

    public function create(): RedirectResponse
    {
        return to_route('admin.email-notifications.index');
    }

    public function store(EmailNotificationRequest $request): RedirectResponse
    {
        EmailNotification::query()->create($request->validated());

        return to_route('admin.email-notifications.index')->with('success', 'Penerima email berhasil ditambahkan.');
    }

    public function edit(Request $request, EmailNotification $emailNotification): Response
    {
        return $this->index($request)->with('recipient', $emailNotification);
    }

    public function update(EmailNotificationRequest $request, EmailNotification $emailNotification): RedirectResponse
    {
        $emailNotification->update($request->validated());

        return to_route('admin.email-notifications.index')->with('success', 'Penerima email berhasil diperbarui.');
    }

    public function destroy(EmailNotification $emailNotification): RedirectResponse
    {
        $emailNotification->delete();

        return to_route('admin.email-notifications.index')->with('success', 'Penerima email berhasil dihapus.');
    }
}
