<?php

namespace App\Http\Controllers\Admin;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SettingRequest;
use App\Http\Requests\Settings\TwoFactorAuthenticationRequest;
use App\Services\Admin\SettingManagementService;
use App\Services\Integrations\BiteshipService;
use App\Services\Profile\ProfileService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Response;
use Laravel\Fortify\Features;

class SettingController extends Controller
{
    use PasswordValidationRules, ProfileValidationRules;

    public function index(TwoFactorAuthenticationRequest $request, SettingManagementService $settings): Response
    {
        $user = $request->user();

        $twoFactor = $request->routeIs('admin.settings.index') && $user->hasVerifiedEmail()
            && Features::canManageTwoFactorAuthentication();
        $needsPassword = $twoFactor && Features::optionEnabled(Features::twoFactorAuthentication(), 'confirmPassword')
            && now()->timestamp - $request->session()->get('auth.password_confirmed_at', 0) >= config('auth.password_timeout', 10800);
        if ($twoFactor && ! $needsPassword) {
            $request->ensureStateIsValid();
        }

        return inertia('admin/settings/index', [
            ...$settings->indexData($request),
            'account' => [
                ...$user->only('name', 'email', 'phone', 'avatar_url'),
                'google' => filled($user->google_id),
                'verified' => $user->hasVerifiedEmail(),
                'verificationSent' => $request->session()->get('status') === 'verification-link-sent',
                'needsPassword' => $needsPassword,
                'requiresConfirmation' => Features::optionEnabled(Features::twoFactorAuthentication(), 'confirm'),
                'twoFactor' => $twoFactor ? $user->hasEnabledTwoFactorAuthentication() : null,
            ],
        ]);
    }

    public function account(Request $request, ProfileService $profiles): RedirectResponse
    {
        $user = $request->user();
        $rules = $this->profileRules($user->id);
        $rules['remove_avatar'] = ['sometimes', 'boolean'];
        if ($user->google_id) {
            $rules['email'][] = Rule::in([$user->email]);
        }
        $changingPassword = $request->anyFilled(['password', 'password_confirmation']);
        if ($request->input('email') !== $user->email || $changingPassword) {
            $rules['current_password'] = $this->currentPasswordRules();
        }
        if ($changingPassword) {
            if (! $user->hasVerifiedEmail()) {
                throw ValidationException::withMessages(['password' => 'Verify your email before changing your password.']);
            }
            $rules['password'] = $this->passwordRules();
        }
        $data = $request->validate($rules);
        unset($data['current_password']);
        $profiles->updateProfile($user, $data);

        return to_route('admin.settings.index');
    }

    public function areas(Request $request, BiteshipService $biteship): JsonResponse
    {
        $postal = $request->validate(['postal_code' => ['required', 'string', 'regex:/^[0-9]{5}$/D']])['postal_code'];
        try {
            $areas = $biteship->areaSearch($postal);
        } catch (ConnectionException|ValidationException) {
            return response()->json(['message' => 'Biteship is unavailable. Retry or enter the address manually.'], 503);
        }

        return response()->json(['areas' => collect($areas)
            ->filter(fn ($area) => (string) $area['postal_code'] === $postal && filled($area['administrative_division_level_1_name']) && filled($area['administrative_division_level_2_name']))
            ->map(fn ($area) => [
                'origin_province' => $area['administrative_division_level_1_name'],
                'origin_city' => $area['administrative_division_level_2_name'],
                'origin_district' => $area['administrative_division_level_3_name'] ?? '',
                'latitude' => $area['latitude'],
                'longitude' => $area['longitude'],
            ])->unique()->values()]);
    }

    public function update(SettingRequest $request, SettingManagementService $settings): RedirectResponse
    {
        DB::transaction(fn () => $settings->update($request->validated()));

        return back()->with('success', 'Settings berhasil disimpan.');
    }
}
