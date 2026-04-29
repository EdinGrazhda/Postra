<?php

namespace App\Http\Controllers;

use App\Services\BrandScraperService;
use App\Services\PosterAIService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class PosterController extends Controller
{
    public function __construct(
        private readonly BrandScraperService $scraperService,
        private readonly PosterAIService $posterAIService,
    ) {}

    /**
     * Analyze a website URL and extract brand information.
     * POST /api/analyze-url
     */
    public function analyzeUrl(Request $request): JsonResponse
    {
        $request->validate(['url' => 'required|url|max:500']);

        try {
            $data = $this->scraperService->scrape($request->input('url'));
            return response()->json(['success' => true, 'data' => $data]);
        } catch (\RuntimeException $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 422);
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
        $count    = (int) $request->input('count', 4);

        if (empty($prompt) && empty($url)) {
            return response()->json(['success' => false, 'error' => 'Provide a prompt or URL.'], 422);
        }

        try {
            $posters = $this->posterAIService->generate($prompt, $url, $platform, $size, $tone, $count);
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

        return response()->json(['success' => true, 'message' => 'Export initiated on client.']);
    }
}
