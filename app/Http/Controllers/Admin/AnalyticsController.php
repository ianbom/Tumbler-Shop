<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\Admin\AnalyticsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AnalyticsController extends Controller
{
    public function index(Request $request, AnalyticsService $analytics): Response|StreamedResponse
    {
        $report = $analytics->report($request);
        if (! $request->boolean('export')) {
            return inertia('admin/analytics/index', $report);
        }

        return response()->streamDownload(function () use ($report) {
            $out = fopen('php://output', 'w');
            $write = function ($values) use ($out) {
                fputcsv($out, array_map(fn ($v) => is_string($v) && preg_match('/^[\s\x00-\x1f]*[=+@-]/u', $v) ? "'".$v : $v, $values), ',', '"', '');
            };
            $write(array_keys($report['filters']));
            $write(array_values($report['filters']));
            foreach ($report['panels'] as $panel) {
                $write([]);
                $write([$panel['title'], $panel['note']]);
                $keys = array_filter(array_keys($panel['rows'][0] ?? []), fn ($k) => ! str_starts_with((string) $k, '_'));
                $write($keys);
                foreach ($panel['rows'] as $row) {
                    $write(array_map(fn ($key) => $row[$key] ?? null, $keys));
                }
            }
            fclose($out);
        }, 'analytics-'.$report['filters']['tab'].'.csv', ['Content-Type' => 'text/csv; charset=UTF-8', 'Cache-Control' => 'private, no-store']);
    }

    public function costs(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'type' => 'required|in:sku,ad',
            'amount' => 'required|numeric|decimal:0,2|min:0|max:999999999999',
            'sku' => 'exclude_unless:type,sku|required|integer|exists:product_variants,id,deleted_at,NULL',
            'day' => 'exclude_unless:type,ad|required|date_format:Y-m-d|before_or_equal:'.now('Asia/Jakarta')->toDateString(),
            'campaign' => ['exclude_unless:type,ad', 'required', 'string', 'regex:/^[a-zA-Z0-9_-]{1,100}$/D'],
        ]);
        if ($data['type'] === 'sku') {
            DB::table('variant_costs')->upsert([['variant_id' => $data['sku'], 'cost' => $data['amount']]], ['variant_id'], ['cost']);
        } else {
            DB::table('campaign_spend')->upsert([['day' => $data['day'], 'campaign' => strtolower($data['campaign']), 'amount' => $data['amount']]], ['day', 'campaign'], ['amount']);
        }

        return back();
    }
}
