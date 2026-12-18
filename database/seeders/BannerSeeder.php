<?php

namespace Database\Seeders;

use App\Models\Banner;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class BannerSeeder extends Seeder
{
    public function run(): void
    {
        $catalog = route('list', absolute: false);
        $images = collect(File::files(public_path('banner')))
            ->filter(fn ($file) => in_array(File::mimeType($file->getPathname()), ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'], true))
            ->values();

        foreach ($images as $index => $image) {
            $url = '/banner/'.rawurlencode($image->getFilename());
            $banner = Banner::firstOrNew(['image_desktop_url' => $url]);
            if ($banner->exists) {
                $banner->update(['button_url' => $catalog]);

                continue;
            }

            if ($index === 0) {
                $banner = Banner::where('image_desktop_url', '/img/tumbler/hero.webp')
                    ->where('title', 'Temukan tumbler untuk rutinitasmu')->where('sort_order', 10)
                    ->where('is_active', true)->where('button_url', $catalog)->first() ?? $banner;
            }

            $banner->fill([
                'title' => 'Kenkay Drinkware Collection '.($index + 1),
                'image_desktop_url' => $url,
                'button_url' => $catalog,
                'sort_order' => ($index + 1) * 10,
                'is_active' => true,
            ])->save();
        }
    }
}
