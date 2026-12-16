<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class RecordStoreVisit
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->header('DNT') === '1' || $request->header('Sec-GPC') === '1') {
            $request->session()->forget('analytics');

            return $next($request);
        }
        if (! $request->routeIs('home', 'about', 'contact', 'list', 'detail', 'cart', 'checkout', 'cart.add-product-variant', 'wishlist.store', 'checkout.place-order', 'my-wishlist', 'policy.*')
            || $request->user()?->role === 'admin' || $request->isMethod('HEAD')
            || $request->header('Purpose') === 'prefetch') {
            return $next($request);
        }
        $session = $request->session();
        if (! $session->has('analytics.visit')) {
            $session->put('analytics.visit', Str::random(40));
        }
        $campaign = $request->query('utm_campaign');
        if (is_string($campaign) && preg_match('/^[a-z0-9_-]{1,100}$/iD', $campaign)) {
            $session->put('analytics.campaign', strtolower($campaign));
        }

        $response = $next($request);
        if ($request->routeIs('checkout.place-order') || ! ($response->isSuccessful() || ($request->isMethod('post') && $response->isRedirect()))) {
            return $response;
        }

        $term = $request->routeIs('list') ? $request->query('search') : null;
        // Store only short search phrases, excluding contact details and long numeric identifiers.
        $term = is_string($term) && preg_match('/^[\pL\pN _-]{1,80}$/uD', $term) && ! preg_match('/\d{6}/', preg_replace('/\D/', '', $term)) ? Str::lower(trim($term)) : null;
        rescue(fn () => DB::table('store_events')->insert([
            'visit_key' => $session->get('analytics.visit'),
            'event' => $request->route()->getName(),
            'term' => $term ?: null,
            'results' => $request->attributes->get('search_results'),
            'product_id' => $request->attributes->get('viewed_product') ?? $request->route('productVariant')?->product_id ?? $request->route('product')?->id,
            'created_at' => now(),
        ]));

        return $response;
    }
}
