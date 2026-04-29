<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class BrandScraperService
{
    /**
     * Fetch a URL and return extracted brand information.
     *
     * @throws \RuntimeException when the URL cannot be fetched.
     */
    public function scrape(string $url): array
    {
        $response = Http::timeout(15)
            ->withoutVerifying()
            ->withHeaders([
                'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
                'Accept'     => 'text/html,application/xhtml+xml,*/*;q=0.9',
            ])
            ->get($url);

        if (!$response->successful()) {
            throw new \RuntimeException('Could not fetch the URL (HTTP ' . $response->status() . ').');
        }

        return $this->extractBrandInfo($response->body(), $url);
    }

    private function extractBrandInfo(string $html, string $url): array
    {
        $title       = $this->getMeta($html, 'title');
        $description = $this->getMeta($html, 'description');
        $ogImage     = $this->getOgMeta($html, 'og:image');
        $ogTitle     = $this->getOgMeta($html, 'og:title');
        $siteName    = $this->getOgMeta($html, 'og:site_name');

        preg_match('/<meta[^>]+name=["\']theme-color["\'][^>]+content=["\']([^"\']+)["\']/', $html, $colorMatch);
        $themeColor = $colorMatch[1] ?? null;

        return [
            'url'           => $url,
            'title'         => $ogTitle ?: $title,
            'description'   => $description,
            'og_image'      => $ogImage,
            'business_type' => 'Business',
            'colors'        => $themeColor ? [$themeColor] : [],
            'site_name'     => $siteName,
        ];
    }

    private function getMeta(string $html, string $name): ?string
    {
        if ($name === 'title') {
            preg_match('/<title[^>]*>([^<]+)<\/title>/i', $html, $m);
            return isset($m[1]) ? trim(strip_tags($m[1])) : null;
        }
        preg_match('/<meta[^>]+name=["\']' . preg_quote($name, '/') . '["\'][^>]+content=["\']([^"\']+)["\'][^>]*>/i', $html, $m);
        return $m[1] ?? null;
    }

    private function getOgMeta(string $html, string $property): ?string
    {
        preg_match('/<meta[^>]+property=["\']' . preg_quote($property, '/') . '["\'][^>]+content=["\']([^"\']+)["\'][^>]*>/i', $html, $m);
        return $m[1] ?? null;
    }
}
