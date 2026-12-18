<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BannerRequest;
use App\Models\Banner;
use App\Services\Admin\BannerManagementService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Response;

class BannerController extends Controller
{
    public function index(Request $request, BannerManagementService $banners): Response
    {
        return inertia('admin/banners/index', $banners->indexData($request));
    }

    public function store(BannerRequest $request, BannerManagementService $banners): RedirectResponse
    {
        $banners->save(new Banner, $request);

        return redirect()->route('admin.banners.index')->with('success', 'Banner berhasil dibuat.');
    }

    public function update(BannerRequest $request, Banner $banner, BannerManagementService $banners): RedirectResponse
    {
        $banners->save($banner, $request);

        return redirect()->route('admin.banners.index')->with('success', 'Banner berhasil diperbarui.');
    }
}
