<?php

use App\Http\Controllers\Admin\AnalyticsController;
use App\Http\Controllers\Admin\BannerController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\CustomerController as AdminCustomerController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\EmailNotificationController;
use App\Http\Controllers\Admin\FlashSaleController;
use App\Http\Controllers\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Admin\ProductVariantController;
use App\Http\Controllers\Admin\SettingController as AdminSettingController;
use App\Http\Controllers\Admin\VoucherController;
use App\Http\Controllers\Auth\GoogleAuthController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\Customer\AddressController;
use App\Http\Controllers\Customer\BiteshipAreaController;
use App\Http\Controllers\Customer\CartController;
use App\Http\Controllers\Customer\CheckoutController;
use App\Http\Controllers\Customer\DokuFinishController;
use App\Http\Controllers\Customer\HomeController as CustomerHomeController;
use App\Http\Controllers\Customer\NotificationController as CustomerNotificationController;
use App\Http\Controllers\Customer\OrderController as CustomerOrderController;
use App\Http\Controllers\Customer\ProductController as CustomerProductController;
use App\Http\Controllers\Customer\WishlistController;
use App\Http\Controllers\Settings\ProfileController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', [CustomerHomeController::class, 'index'])->name('home');
Route::inertia('/about', 'about/index')->name('about');
Route::get('/contact', ContactController::class)->name('contact');

Route::middleware('guest')->group(function () {
    Route::get('/auth/google', [GoogleAuthController::class, 'redirect'])->name('auth.google.redirect');
    Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])->name('auth.google.callback');
});

Route::get('/detail', [CustomerProductController::class, 'show'])->name('detail');
Route::get('/list', [CustomerProductController::class, 'index'])->name('list');

// Policy Routes
Route::inertia('/privacy-policy', 'customer/policy/privacy-policy')->name('policy.privacy');
Route::inertia('/no-return-policy', 'customer/policy/no-return-policy')->name('policy.no-return');
Route::inertia('/shipping-policy', 'customer/policy/shipping-policy')->name('policy.shipping');
Route::inertia('/terms-conditions', 'customer/policy/term-condition')->name('policy.terms');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function (Request $request) {
        return redirect()->route(
            $request->user()->role === 'admin' ? 'admin.dashboard' : 'my-profile'
        );
    })->name('dashboard');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/my-profile', [ProfileController::class, 'customerEdit'])->name('my-profile');
    Route::patch('/my-profile', [ProfileController::class, 'update'])->name('my-profile.update');
    Route::get('/my-cart', [CartController::class, 'index'])->name('cart');
    Route::post('/product-variants/{productVariant}/add-to-cart', [CartController::class, 'addProductVariantToCart'])->name('cart.add-product-variant');
    Route::patch('/cart-items/{cartItem}', [CartController::class, 'updateCartItemQuantity'])->name('cart.items.update');
    Route::delete('/cart-items/{cartItem}', [CartController::class, 'removeCartItem'])->name('cart.items.destroy');
    Route::get('/checkout', [CheckoutController::class, 'show'])->name('checkout');
    Route::get('/my-order', [CustomerOrderController::class, 'index'])->name('my-order');
    Route::get('/my-order/{order}', [CustomerOrderController::class, 'show'])->name('order.detail');
    Route::post('/my-order/{order}/cancel', [CustomerOrderController::class, 'cancel'])->name('order.cancel');
    Route::get('/payments/doku/finish', DokuFinishController::class)->name('payments.doku.finish');
    Route::get('/wishlist', [WishlistController::class, 'index'])->name('my-wishlist');
    Route::post('/wishlist/{product}', [WishlistController::class, 'store'])->name('wishlist.store');
    Route::delete('/wishlist/products/{product}', [WishlistController::class, 'destroyProduct'])->name('wishlist.products.destroy');
    Route::delete('/wishlist/{wishlist}', [WishlistController::class, 'destroy'])->name('wishlist.destroy');
    Route::get('/notifications', [CustomerNotificationController::class, 'index'])->name('notifications');
    Route::post('/notifications/read-all', [CustomerNotificationController::class, 'markAllAsRead'])->name('notifications.read-all');
    Route::post('/notifications/{notification}/read', [CustomerNotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::get('/biteship/areas', BiteshipAreaController::class)->name('biteship.areas');
    Route::post('/checkout/shipping-rates', [CheckoutController::class, 'shippingRates'])->name('checkout.shipping-rates');
    Route::post('/checkout/shipping-rate', [CheckoutController::class, 'selectShippingRate'])->name('checkout.shipping-rate');
    Route::post('/checkout/voucher', [CheckoutController::class, 'applyVoucher'])->name('checkout.voucher.apply');
    Route::delete('/checkout/voucher', [CheckoutController::class, 'removeVoucher'])->name('checkout.voucher.remove');
    Route::post('/checkout/place-order', [CheckoutController::class, 'placeOrder'])->name('checkout.place-order');
    Route::get('/address', [AddressController::class, 'index'])->name('manage-address');
    Route::post('/address', [AddressController::class, 'store'])->name('manage-address.store');
    Route::put('/address/{customerAddress}', [AddressController::class, 'update'])->name('manage-address.update');
    Route::delete('/address/{customerAddress}', [AddressController::class, 'destroy'])->name('manage-address.destroy');
});

Route::middleware(['auth', 'admin', 'admin.activity'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', fn () => to_route('admin.dashboard'))->name('home');
    Route::get('dashboard', AdminDashboardController::class)->name('dashboard');
    Route::post('products/bulk', [AdminProductController::class, 'bulk'])->name('products.bulk');
    Route::resource('flash-sales', FlashSaleController::class)
        ->parameters(['flash-sales' => 'flashSale'])->only(['index', 'store', 'update', 'destroy']);
    Route::resource('banners', BannerController::class)->only(['index', 'store', 'update']);
    Route::resource('vouchers', VoucherController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('categories', CategoryController::class)->only(['index', 'store', 'update']);
    Route::get('product-variants', [ProductVariantController::class, 'index'])->name('product-variants.index');
    Route::resource('products', AdminProductController::class);
    Route::post('products/{product}/archive', [AdminProductController::class, 'archive'])->name('products.archive');
    Route::post('products/{product}/publish', [AdminProductController::class, 'publish'])->name('products.publish');
    Route::resource('email-notifications', EmailNotificationController::class)
        ->parameters(['email-notifications' => 'emailNotification'])
        ->except('show');
    Route::get('orders', [AdminOrderController::class, 'index'])->name('orders.index');
    Route::get('orders/{order}', [AdminOrderController::class, 'show'])->whereNumber('order')->name('orders.show');
    Route::inertia('filters', 'admin/filters/index')->name('filters.index');
    Route::get('customers', [AdminCustomerController::class, 'index'])->name('customers.index');
    Route::get('customers/detail', [AdminCustomerController::class, 'show'])->name('customers.detail');
    Route::post('customers', [AdminCustomerController::class, 'store'])->name('customers.store');
    Route::patch('customers/{customer}', [AdminCustomerController::class, 'update'])->whereNumber('customer')->name('customers.update');
    Route::patch('customers/{customer}/status', [AdminCustomerController::class, 'status'])->whereNumber('customer')->name('customers.status');
    Route::get('analytics', [AnalyticsController::class, 'index'])->name('analytics.index');
    Route::post('analytics/costs', [AnalyticsController::class, 'costs'])->name('analytics.costs');
    Route::inertia('messages', 'admin/messages/index')->name('messages.index');
    Route::get('settings', [AdminSettingController::class, 'index'])->name('settings.index');
    foreach (['store', 'payment', 'shipping', 'contact'] as $section) {
        Route::get('settings/'.$section, [AdminSettingController::class, 'index'])
            ->defaults('section', $section === 'contact' ? 'store' : $section)->name('settings.'.$section);
    }
    Route::post('settings/account', [AdminSettingController::class, 'account'])->middleware('throttle:6,1')->name('settings.account');
    Route::delete('settings/account', [ProfileController::class, 'destroy'])->middleware(['verified', 'throttle:6,1'])->name('settings.account.destroy');
    Route::put('settings', [AdminSettingController::class, 'update'])->name('settings.update');
    Route::get('settings/areas', [AdminSettingController::class, 'areas'])->middleware('throttle:30,1')->name('settings.areas');
});

require __DIR__.'/settings.php';
