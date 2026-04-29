<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class PosterAIService
{
    /**
     * Generate poster variations.
     * Uses Ollama/OpenAI-compatible API when AI_BASE_URL is configured,
     * otherwise returns deterministic mock posters for dev/demo.
     */
    public function generate(
        string $prompt,
        string $url,
        string $platform,
        string $size,
        string $tone,
        int $count
    ): array {
        $aiBase = config('services.ai.base_url');

        if ($aiBase) {
            return $this->callOllama($prompt, $url, $platform, $size, $tone, $count, $aiBase);
        }

        return $this->buildMockPosters($prompt, $url, $platform, $size, $tone, $count);
    }

    // -------------------------------------------------------------------------
    // Ollama / OpenAI-compatible
    // -------------------------------------------------------------------------

    private function callOllama(
        string $prompt,
        string $url,
        string $platform,
        string $size,
        string $tone,
        int $count,
        string $base
    ): array {
        $systemPrompt = $this->buildSystemPrompt($platform, $size, $tone, $count);
        $userContent = $this->buildUserContext($prompt, $url);

        $response = Http::timeout(60)
            ->post("{$base}/api/chat", [
                'model' => config('services.ai.model', 'qwen2.5:7b'),
                'messages' => [
                    ['role' => 'system', 'content' => $systemPrompt],
                    ['role' => 'user',   'content' => $userContent],
                ],
                'stream' => false,
            ]);

        if (! $response->successful()) {
            throw new \RuntimeException('AI request failed: '.$response->status());
        }

        $content = $response->json('message.content') ?? $response->json('choices.0.message.content');

        // Strip markdown code fences if present
        $content = preg_replace('/^```(?:json)?\n?|\n?```$/m', '', trim($content));
        $parsed = json_decode($content, true);

        if (! is_array($parsed) || empty($parsed)) {
            throw new \RuntimeException('AI returned invalid JSON');
        }

        return $this->hydratePosters($parsed, $platform, $size);
    }

    // -------------------------------------------------------------------------
    // Prompt engineering — rich "training" context
    // -------------------------------------------------------------------------

    private function buildSystemPrompt(string $platform, string $size, string $tone, int $count): string
    {
        $platformGuide = $this->getPlatformGuide($platform);
        $toneGuide = $this->getToneGuide($tone);
        $sizeLabel = match ($size) {
            'post' => '1080×1080 square',
            'story' => '1080×1920 vertical story',
            'banner' => '1200×628 horizontal banner',
            default => $size,
        };

        return <<<PROMPT
You are a world-class social media content designer and brand strategist with deep expertise in high-converting social media posts.

PLATFORM: {$platform} ({$sizeLabel})
{$platformGuide}

TONE: {$tone}
{$toneGuide}

COPY BEST PRACTICES:
• Headlines: Active verb or bold statement. Max 8 words. Hook instantly.
• Subtitles: Clear benefit or curiosity gap. Max 20 words.
• CTAs: Action verb + instant benefit (e.g. "Start Free", "Claim Offer", "See Results").
• Captions: Pain point → solution → CTA. Max 30 words. Platform-native language.
• Hashtags: 1 broad (1M+ posts) + 2 niche (10K–100K) + 1 brand-relevant.

COLOR DIRECTION BY TEMPLATE:
• dark: deep backgrounds (#0A0A0A–#1E293B) + one vivid accent + white text
• bold: brand color + black + high-contrast secondary
• minimal: off-white/cream (#F5F0E8, #FAFAF9) + single muted accent + dark text
• light: soft pastels + dark readable text
• gradient: rich primary + semi-transparent accent overlay

VARIATION RULES — each of the {$count} posters MUST be distinct:
1. Different template (dark / bold / minimal / gradient / light)
2. Completely different color palette (change all 3 hex values)
3. Different headline angle: feature, benefit, emotion, social proof, or urgency
4. Different CTA wording
5. Different layout description

CONTEXT MERGING (when both prompt AND URL are provided):
• Extract brand identity from the URL/site info
• Apply the creative direction from the prompt as the primary override
• Synthesize both: brand foundation from URL + creative direction from prompt

Return ONLY a valid JSON array — no markdown fences, no explanation:
[
  {{
    "brand_name": "string",
    "business_type": "string",
    "tone": "{$tone}",
    "colors": ["#hex1", "#hex2", "#hex3"],
    "template": "dark|bold|minimal|gradient|light",
    "poster": {{
      "headline": "string (max 8 words)",
      "subtitle": "string (max 20 words)",
      "cta": "string (max 4 words)",
      "caption": "string (max 30 words)",
      "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4"],
      "layout": "string"
    }}
  }}
]
PROMPT;
    }

    private function buildUserContext(string $prompt, string $url): string
    {
        $hasBoth = ! empty($prompt) && ! empty($url);

        if ($hasBoth) {
            return <<<CTX
Generate posters using BOTH inputs. Let the URL define brand identity; let the prompt guide the creative direction and override defaults.

BRAND/WEBSITE: {$url}
CREATIVE BRIEF: {$prompt}
CTX;
        }

        if (! empty($url)) {
            return "Generate posters for this brand. Infer business name, industry, personality, and ideal color palette from:\n\nURL: {$url}";
        }

        return "Generate posters based on this creative brief:\n\n{$prompt}";
    }

    private function getPlatformGuide(string $platform): string
    {
        return match ($platform) {
            'instagram' => 'Visual-first. Aspirational/lifestyle language. 3–5 hashtags. Emojis add energy (1–2 max). Best hooks: "POV:", rhetorical questions. CTAs: "Save this →", "Tag a friend", "Link in bio".',
            'facebook' => 'Community and trust-building tone. Longer captions OK. Social proof is powerful (numbers, testimonials). CTAs: "Learn more", "Share with someone who needs this", "Comment below".',
            'linkedin' => 'Professional thought-leadership. Lead with bold insight or industry stat. Specific and data-driven — avoid fluffy adjectives. CTAs: "DM me", "What do you think?". Framework-style headlines work well.',
            'tiktok' => "Bold, fast, thumb-stopping. Gen-Z/millennial aware. Short punchy text — less is more. High-contrast energetic designs. CTAs: \"Watch 'til the end\", \"Duet this\", \"Comment your answer\".",
            default => '',
        };
    }

    private function getToneGuide(string $tone): string
    {
        return match ($tone) {
            'premium' => 'Sophisticated vocabulary: "crafted", "curated", "elevated". Understated confidence. No exclamation marks. Deep darks + single metallic/electric accent.',
            'funny' => 'Unexpected headline twist — set up expectation, subvert it. Pop culture refs, relatable situations. Emojis for comedic timing. Keep it inclusive.',
            'minimal' => 'One idea per poster. Power in brevity — 3-word headlines beat 8. White space IS the design. Clean and factual. Light/minimal templates only.',
            'luxury' => 'Exclusivity language: "limited", "invitation-only", "select". Never "cheap" — say "investment". Gold/black/deep navy palettes mandatory. Name-drop craftsmanship.',
            'viral' => 'Strongest possible hook: FOMO, controversy, surprise. "Nobody talks about this but...", "Stop doing X". Bold claims with specifics. CTAs trigger sharing.',
            default => '',
        };
    }

    // -------------------------------------------------------------------------
    // Hydration & mock data
    // -------------------------------------------------------------------------

    private function hydratePosters(array $raw, string $platform, string $size): array
    {
        return array_map(function ($item) use ($platform, $size) {
            return array_merge([
                'id' => Str::uuid()->toString(),
                'platform' => $platform,
                'size' => $size,
                'template' => 'dark',
                'brand_name' => 'Brand',
                'business_type' => 'Business',
                'tone' => 'premium',
                'colors' => ['#0F172A', '#38BDF8', '#FACC15'],
                'poster' => [
                    'headline' => 'Your Headline',
                    'subtitle' => 'Your subtitle goes here.',
                    'cta' => 'Learn More',
                    'caption' => 'Caption for your post.',
                    'hashtags' => ['#brand', '#social'],
                    'layout' => 'default',
                ],
            ], $item, ['id' => Str::uuid()->toString(), 'platform' => $platform, 'size' => $size]);
        }, $raw);
    }

    private function buildMockPosters(
        string $prompt,
        string $url,
        string $platform,
        string $size,
        string $tone,
        int $count
    ): array {
        $templates = ['dark', 'bold', 'minimal', 'gradient', 'light'];
        $presets = [
            [
                'brand_name' => 'YourBrand',
                'business_type' => 'Business',
                'colors' => ['#0F172A', '#38BDF8', '#FACC15'],
                'poster' => [
                    'headline' => 'Elevate Your Brand Today',
                    'subtitle' => 'Premium quality products crafted for modern businesses.',
                    'cta' => 'Get Started',
                    'caption' => 'Transform your brand with our expert solutions.',
                    'hashtags' => ['#brand', '#business', '#growth'],
                    'layout' => 'premium dark layout',
                ],
            ],
            [
                'brand_name' => 'YourBrand',
                'business_type' => 'Business',
                'colors' => ['#18181B', '#F59E0B', '#FFFFFF'],
                'poster' => [
                    'headline' => 'Bold Moves. Big Results.',
                    'subtitle' => 'Unlock your potential with our proven approach.',
                    'cta' => 'Start Now',
                    'caption' => 'Join thousands of businesses already growing with us.',
                    'hashtags' => ['#success', '#growth', '#brand'],
                    'layout' => 'bold gold layout',
                ],
            ],
            [
                'brand_name' => 'YourBrand',
                'business_type' => 'Business',
                'colors' => ['#F5F0E8', '#6B4F3A', '#2D2D2D'],
                'poster' => [
                    'headline' => 'Simple. Clean. Powerful.',
                    'subtitle' => 'The minimal approach that speaks volumes.',
                    'cta' => 'Discover More',
                    'caption' => 'Less noise. More impact.',
                    'hashtags' => ['#minimal', '#clean', '#design'],
                    'layout' => 'minimal light layout',
                ],
            ],
            [
                'brand_name' => 'YourBrand',
                'business_type' => 'Business',
                'colors' => ['#0A0A0A', '#22C55E', '#FFFFFF'],
                'poster' => [
                    'headline' => 'The Future Is Now',
                    'subtitle' => 'Next-generation solutions for forward-thinking teams.',
                    'cta' => 'Join Free',
                    'caption' => 'Be part of something bigger.',
                    'hashtags' => ['#innovation', '#future', '#tech'],
                    'layout' => 'vibrant green gradient',
                ],
            ],
        ];

        $results = [];
        for ($i = 0; $i < min($count, count($presets)); $i++) {
            $preset = $presets[$i];
            $results[] = [
                'id' => Str::uuid()->toString(),
                'platform' => $platform,
                'size' => $size,
                'template' => $templates[$i % count($templates)],
                'tone' => $tone,
                'brand_name' => $preset['brand_name'],
                'business_type' => $preset['business_type'],
                'colors' => $preset['colors'],
                'poster' => $preset['poster'],
            ];
        }

        return $results;
    }
}
