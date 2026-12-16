<?php

namespace App\Http\Controllers\Admin;

use App\Concerns\ProfileValidationRules;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\Admin\CustomerManagementService;
use App\Services\Profile\ProfileService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Response;

class CustomerController extends Controller
{
    use ProfileValidationRules;

    public function index(Request $request, CustomerManagementService $customers): Response
    {
        return inertia('admin/customers/index', $customers->indexData($request));
    }

    public function show(Request $request, CustomerManagementService $customers): Response
    {
        $id = $request->query('id');
        abort_unless(is_string($id) && ctype_digit($id), 404);

        return inertia('admin/customers/detail', $customers->detailData(User::findOrFail($id)));
    }

    public function store(Request $request): RedirectResponse
    {
        $attributes = $request->validate([
            'name' => $this->nameRules(),
            'email' => $this->emailRules(),
            'phone' => $this->phoneRules(),
        ]);
        User::create([...$attributes, 'password' => Str::password(32)]);

        return to_route('admin.customers.index');
    }

    public function update(Request $request, User $customer, ProfileService $profiles): RedirectResponse
    {
        abort_unless($customer->role === 'customer', 404);
        $rules = $this->profileRules($customer->id);
        if ($customer->google_id) {
            $rules['email'][] = Rule::in([$customer->email]);
        }
        $profiles->updateProfile($customer, $request->validate($rules));

        return to_route('admin.customers.detail', ['id' => $customer->id]);
    }

    public function status(Request $request, User $customer): RedirectResponse
    {
        abort_unless($customer->role === 'customer', 404);
        $customer->forceFill($request->validate(['is_active' => 'required|boolean']))->save();

        return back();
    }
}
