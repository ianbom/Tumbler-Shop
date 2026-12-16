<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Services\Customer\ProductBrowsingService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request, ProductBrowsingService $products): Response
    {
        $data = $products->productListData($request);
        $request->attributes->set('search_results', $data['products']->total());

        return Inertia::render('customer/products/list-product', $data);
    }

    public function show(Request $request, ProductBrowsingService $products): Response
    {
        $data = $products->productDetailData($request);
        $request->attributes->set('viewed_product', $data['product']['id']);

        return Inertia::render('customer/products/detail-product', $data);
    }
}
