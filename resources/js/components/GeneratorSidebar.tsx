import { motion } from 'framer-motion';
import { Wand2, Link, Loader2, Sparkles } from 'lucide-react';
import { usePosterStore } from '@/store/usePosterStore';
import { analyzeUrl, generatePosters } from '@/services/poster';
import type { Platform, PosterSize, Tone } from '@/types/poster';

const PLATFORMS: { value: Platform; label: string; icon: string }[] = [
    { value: 'instagram', label: 'Instagram', icon: '📸' },
    { value: 'facebook', label: 'Facebook', icon: '📘' },
    { value: 'linkedin', label: 'LinkedIn', icon: '💼' },
    { value: 'tiktok', label: 'TikTok', icon: '🎵' },
];

const SIZES: { value: PosterSize; label: string; desc: string }[] = [
    { value: 'post', label: 'Post', desc: '1080×1080' },
    { value: 'story', label: 'Story', desc: '1080×1920' },
    { value: 'banner', label: 'Banner', desc: '1200×628' },
];

const TONES: { value: Tone; label: string }[] = [
    { value: 'premium', label: '✨ Premium' },
    { value: 'funny', label: '😄 Funny' },
    { value: 'minimal', label: '🎯 Minimal' },
    { value: 'luxury', label: '💎 Luxury' },
    { value: 'viral', label: '🔥 Viral' },
];

export function GeneratorSidebar() {
    const {
        prompt,
        setPrompt,
        url,
        setUrl,
        platform,
        setPlatform,
        size,
        setSize,
        tone,
        setTone,
        isGenerating,
        setIsGenerating,
        isAnalyzingUrl,
        setIsAnalyzingUrl,
        setPosters,
        setError,
        error,
    } = usePosterStore();

    const handleAnalyzeUrl = async () => {
        if (!url.trim()) return;
        setIsAnalyzingUrl(true);
        setError(null);
        const res = await analyzeUrl(url.trim());
        setIsAnalyzingUrl(false);
        if (!res.success) {
            setError(res.error ?? 'Failed to analyze URL');
            return;
        }
        const brand = res.data;
        const autoPrompt = `Create a ${tone} ${platform} ${size} poster for ${brand.business_type ?? 'this business'} called "${brand.title ?? brand.url}". ${brand.description ?? ''}`;
        setPrompt(autoPrompt);
    };

    const handleGenerate = async () => {
        if (!prompt.trim() && !url.trim()) {
            setError('Please enter a prompt or website URL.');
            return;
        }
        setIsGenerating(true);
        setError(null);
        const res = await generatePosters({
            prompt: prompt || undefined,
            url: url || undefined,
            platform,
            size,
            tone,
            count: 4,
        });
        setIsGenerating(false);
        if (!res.success || res.posters.length === 0) {
            setError(res.error ?? 'Generation failed. Please try again.');
            return;
        }
        setPosters(res.posters);
    };

    return (
        <motion.aside
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="flex flex-col gap-4 overflow-y-auto pr-1"
        >
            <div className="glass-panel flex flex-col gap-4 p-5">
                <h2 className="text-sm font-semibold tracking-widest text-white/60 uppercase">
                    Prompt
                </h2>
                <textarea
                    rows={4}
                    placeholder="e.g. Create a premium Instagram poster for a barber shop with black and gold colors."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full resize-none rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white placeholder-white/30 transition focus:ring-1 focus:ring-sky-400/60 focus:outline-none"
                />
            </div>

            <div className="glass-panel flex flex-col gap-3 p-5">
                <h2 className="text-sm font-semibold tracking-widest text-white/60 uppercase">
                    Website URL
                </h2>
                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <Link className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-white/30" />
                        <input
                            type="url"
                            placeholder="https://example.com"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pr-3 pl-9 text-sm text-white placeholder-white/30 transition focus:ring-1 focus:ring-sky-400/60 focus:outline-none"
                        />
                    </div>
                    <button
                        onClick={handleAnalyzeUrl}
                        disabled={isAnalyzingUrl || !url.trim()}
                        className="shrink-0 rounded-xl border border-sky-400/30 bg-sky-500/20 px-3 py-2 text-sm text-sky-400 transition hover:bg-sky-500/30 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        {isAnalyzingUrl ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            'Scan'
                        )}
                    </button>
                </div>
            </div>

            <div className="glass-panel flex flex-col gap-3 p-5">
                <h2 className="text-sm font-semibold tracking-widest text-white/60 uppercase">
                    Platform
                </h2>
                <div className="grid grid-cols-2 gap-2">
                    {PLATFORMS.map((p) => (
                        <button
                            key={p.value}
                            onClick={() => setPlatform(p.value)}
                            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition ${
                                platform === p.value
                                    ? 'border-sky-400/50 bg-sky-500/25 text-sky-300'
                                    : 'border-white/10 bg-white/5 text-white/60 hover:bg-white/10'
                            }`}
                        >
                            <span>{p.icon}</span> {p.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="glass-panel flex flex-col gap-3 p-5">
                <h2 className="text-sm font-semibold tracking-widest text-white/60 uppercase">
                    Size
                </h2>
                <div className="flex gap-2">
                    {SIZES.map((s) => (
                        <button
                            key={s.value}
                            onClick={() => setSize(s.value)}
                            className={`flex flex-1 flex-col items-center rounded-xl border py-2.5 text-xs font-medium transition ${
                                size === s.value
                                    ? 'border-violet-400/50 bg-violet-500/25 text-violet-300'
                                    : 'border-white/10 bg-white/5 text-white/60 hover:bg-white/10'
                            }`}
                        >
                            <span className="text-sm font-bold">{s.label}</span>
                            <span className="text-[10px] opacity-60">
                                {s.desc}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            <div className="glass-panel flex flex-col gap-3 p-5">
                <h2 className="text-sm font-semibold tracking-widest text-white/60 uppercase">
                    Tone
                </h2>
                <div className="flex flex-col gap-2">
                    {TONES.map((t) => (
                        <button
                            key={t.value}
                            onClick={() => setTone(t.value)}
                            className={`w-full rounded-xl border px-3 py-2 text-left text-sm font-medium transition ${
                                tone === t.value
                                    ? 'border-amber-400/40 bg-amber-500/20 text-amber-300'
                                    : 'border-white/10 bg-white/5 text-white/60 hover:bg-white/10'
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
            </div>

            {error && (
                <div className="glass-panel border-red-500/40 bg-red-500/10 p-3">
                    <p className="text-sm text-red-400">{error}</p>
                </div>
            )}

            <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 to-violet-500 py-3.5 text-sm font-bold text-black shadow-lg shadow-sky-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {isGenerating ? (
                    <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Generating…
                    </>
                ) : (
                    <>
                        <Sparkles className="h-4 w-4" /> Generate Posters
                    </>
                )}
            </button>
        </motion.aside>
    );
}
