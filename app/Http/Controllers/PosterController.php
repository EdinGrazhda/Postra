<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class PosterController extends Controller
{
    /**
     * Analyze a website URL and extract brand information.
     * POST /api/analyze-url
     */
    public function analyzeUrl(Request $request): JsonResponse
    {
        $request->validate(['url' => 'required|url|max:500']);

        $url = $request->input('url');

        try {
            $response = Http::timeout(15)
                ->withoutVerifying()
                ->withHeaders([
                    'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
                    'Accept'     => 'text/html,application/xhtml+xml,*/*;q=0.9',
                ])
                ->get($url);

            if (!$response->successful()) {
                return response()->json(['success' => false, 'error' => 'Could not fetch the URL (HTTP ' . $response->status() . ').'], 422);
            }

            $html = $response->body();
            $data = $this->extractBrandInfo($html, $url);

            return response()->json(['success' => true, 'data' => $data]);
        } catch (\Exception $e) {
            Log::error('URL analyze error: ' . $e->getMessage());
            return response()->json(['success' => false, 'error' => 'Failed to analyze URL.'], 500);
        }
    }

    /**
     * Generate poster variations via AI.
     * POST /api/generate-poster
     */
    public function generatePoster(Request $request): JsonResponse
    {
        $request->validate([
            'prompt'   => 'nullable|string|max:1000',
            'url'      => 'nullable|url|max:500',
            'platform' => 'nullable|string|in:instagram,facebook,linkedin,tiktok',
            'size'     => 'nullable|string|in:post,story,banner',
            'tone'     => 'nullable|string|in:premium,funny,minimal,luxury,viral',
            'count'    => 'nullable|integer|min:1|max:6',
        ]);

        $prompt   = $request->input('prompt', '');
        $url      = $request->input('url', '');
        $platform = $request->input('platform', 'instagram');
        $size     = $request->input('size', 'post');
        $tone     = $request->input('tone', 'premium');
        $count    = $request->input('count', 4);

        if (empty($prompt) && empty($url)) {
            return response()->json(['success' => false, 'error' => 'Provide a prompt or URL.'], 422);
        }

        try {
            $posters = $this->callAI($prompt, $url, $platform, $size, $tone, $count);
            return response()->json(['success' => true, 'posters' => $posters]);
        } catch (\Exception $e) {
            Log::error('Poster generation error: ' . $e->getMessage());
            return response()->json(['success' => false, 'error' => 'AI generation failed. Please try again.'], 500);
        }
    }

    /**
     * Export poster metadata (placeholder; actual rendering is client-side).
     * POST /api/export-poster
     */
    public function exportPoster(Request $request): JsonResponse
    {
        $request->validate([
            'poster_id' => 'required|string',
            'format'    => 'required|in:png,jpg',
        ]);

        // Client does the actual image rendering via html-to-image.
        // This endpoint could store metadata or return a signed URL in a full implementation.
        return response()->json(['success' => true, 'message' => 'Export initiated on client.']);
    }

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    private function extractBrandInfo(string $html, string $url): array
    {
        $title       = $this->getMeta($html, 'title');
        $description = $this->getMeta($html, 'description');
        $ogImage     = $this->getOgMeta($html, 'og:image');
        $ogTitle     = $this->getOgMeta($html, 'og:title');
        $siteName    = $this->getOgMeta($html, 'og:site_name');

        // Extract colors from inline styles / meta theme-color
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

    /**
     * Call the AI model (Ollama / OpenAI-compatible) and build poster objects.
     * Falls back to deterministic mock when AI_BASE_URL is not configured.
     */
    private function callAI(string $prompt, string $url, string $platform, string $size, string $tone, int $count): array
    {
        $aiBase = config('services.ai.base_url');

        if ($aiBase) {
            return $this->callOllama($prompt, $url, $platform, $size, $tone, $count, $aiBase);
        }

        // Fallback: generate realistic mock posters for dev/demo
        return $this->buildMockPosters($prompt, $url, $platform, $size, $tone, $count);
    }

    private function callOllama(string $prompt, string $url, string $platform, string $size, string $tone, int $count, string $base): array
    {
        $systemPrompt = <<<PROMPT
You are a professional social media designer AI. Given a user prompt or website info, generate {$count} distinct poster variations as a JSON array.

Each element must follow this exact schema:
{
  "brand_name": "string",
  "business_type": "string",
  "tone": "string",
  "colors": ["#hex1", "#hex2", "#hex3"],
  "template": "bold|minimal|gradient|dark|light",
  "poster": {
    "headline": "string (max 8 words)",
    "subtitle": "string (max 20 words)",
    "cta": "string (max 4 words)",
    "caption": "string (max 30 words)",
    "hashtags": ["#tag1", "#tag2", "#tag3"],
    "layout": "string"
  }
}

Platform: {$platform}. Size: {$size}. Tone: {$tone}.
Vary templates, colors, and copy across the {$count} posters. Return ONLY the JSON array, no markdown.
PROMPT;

        $userContent = $prompt ?: "Website URL: {$url}";

        $response = Http::timeout(60)
            ->post("{$base}/api/chat", [
                'model'    => config('services.ai.model', 'qwen2.5:7b'),
                'messages' => [
                    ['role' => 'system', 'content' => $systemPrompt],
                    ['role' => 'user', 'content' => $userContent],
                ],
                'stream' => false,
            ]);

        if (!$response->successful()) {
            throw new \RuntimeException('AI request failed: ' . $response->status());
        }

        $content = $response->json('message.content') ?? $response->json('choices.0.message.content');

        // Strip markdown code fences if present
        $content = preg_replace('/^```(?:json)?\n?|\n?```$/m', '', trim($content));
        $parsed  = json_decode($content, true);

        if (!is_array($parsed) || empty($parsed)) {
            throw new \RuntimeException('AI returned invalid JSON');
        }

        return $this->hydratePosters($parsed, $platform, $size);
    }

    private function hydratePosters(array $raw, string $platform, string $size): array
    {
        return array_map(function ($item) use ($platform, $size) {
            return array_merge([
                'id'             => Str::uuid()->toString(),
                'platform'       => $platform,
                'size'           => $size,
                'template'       => 'dark',
                'brand_name'     => 'Brand',
                'business_type'  => 'Business',
                'tone'           => 'premium',
                'colors'         => ['#0F172A', '#38BDF8', '#FACC15'],
                'poster'         => [
                    'headline' => 'Your Headline',
                    'subtitle' => 'Your subtitle goes here.',
                    'cta'      => 'Learn More',
                    'caption'  => 'Caption for your post.',
                    'hashtags' => ['#brand', '#social'],
                    'layout'   => 'default',
                ],
            ], $item, ['id' => Str::uuid()->toString(), 'platform' => $platform, 'size' => $size]);
        }, $raw);
    }

    private function buildMockPosters(string $prompt, string $url, string $platform, string $size, string $tone, int $count): array
    {
        $templates = ['dark', 'bold', 'minimal', 'gradient', 'light'];
        $presets = [
            [
                'brand_name'    => 'YourBrand',
                'business_type' => 'Business',
                'colors'        => ['#0F172A', '#38BDF8', '#FACC15'],
                'poster'        => [
                    'headline' => 'Elevate Your Brand Today',
                    'subtitle' => 'Premium quality products crafted for modern businesses.',
                    'cta'      => 'Get Started',
                    'caption'  => 'Transform your brand with our expert solutions.',
                    'hashtags' => ['#brand', '#business', '#growth'],
                    'layout'   => 'premium dark layout',
                ],
            ],
            [
                'brand_name'    => 'YourBrand',
                'business_type' => 'Business',
                'colors'        => ['#18181B', '#F59E0B', '#FFFFFF'],
                'poster'        => [
                    'headline' => 'Bold Moves. Big Results.',
                    'subtitle' => 'Unlock your potential with our proven approach.',
                    'cta'      => 'Start Now',
                    'caption'  => 'Join thousands of businesses already growing with us.',
                    'hashtags' => ['#success', '#growth', '#brand'],
                    'layout'   => 'bold gold layout',
                ],
            ],
            [
                'brand_name'    => 'YourBrand',
                'business_type' => 'Business',
                'colors'        => ['#F5F0E8', '#6B4F3A', '#2D2D2D'],
                'poster'        => [
                    'headline' => 'Simple. Clean. Powerful.',
                    'subtitle' => 'The minimal approach that speaks volumes.',
                    'cta'      => 'Discover More',
                    'caption'  => 'Less noise. More impact.',
                    'hashtags' => ['#minimal', '#clean', '#design'],
                    'layout'   => 'minimal light layout',
                ],
            ],
            [
                'brand_name'    => 'YourBrand',
                'business_type' => 'Business',
                'colors'        => ['#0A0A0A', '#22C55E', '#FFFFFF'],
                'poster'        => [
                    'headline' => 'The Future Is Now',
                    'subtitle' => 'Next-generation solutions for forward-thinking teams.',
                    'cta'      => 'Join Free',
                    'caption'  => 'Be part of something bigger.',
                    'hashtags' => ['#innovation', '#future', '#tech'],
                    'layout'   => 'vibrant green gradient',
                ],
            ],
        ];

        $results = [];
        for ($i = 0; $i < min($count, count($presets)); $i++) {
            $preset = $presets[$i];
            $results[] = [
                'id'            => Str::uuid()->toString(),
                'platform'      => $platform,
                'size'          => $size,
                'template'      => $templates[$i % count($templates)],
                'tone'          => $tone,
                'brand_name'    => $preset['brand_name'],
                'business_type' => $preset['business_type'],
                'colors'        => $preset['colors'],
                'poster'        => $preset['poster'],
            ];
        }

        return $results;
    }
}
