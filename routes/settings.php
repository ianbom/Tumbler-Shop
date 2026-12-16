<?php

use App\Http\Controllers\Settings\SecurityController;
use Illuminate\Support\Facades\Route;

Route::get('settings', fn () => to_route(request()->user()->role === 'admin' ? 'admin.settings.index' : 'my-profile'))
    ->middleware('auth');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::put('settings/password', [SecurityController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('user-password.update');

    Route::inertia('settings/appearance', 'settings/appearance')->name('appearance.edit');
});
