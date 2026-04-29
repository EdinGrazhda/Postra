import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Download, Copy, RefreshCw, Share2 } from 'lucide-react';
import { toPng, toJpeg } from 'html-to-image';
import { usePosterStore } from '@/store/usePosterStore';
import { generatePosters } from '@/services/poster';
import { PosterTemplate } from '@/components/poster/PosterTemplate';

export function InfoPanel() {
    const {
        selectedPoster,
        prompt,
        url,
        platform,
        size,
        tone,
        setPosters,
        setIsGenerating,
        isGenerating,
        setIsExportModalOpen,
    } = usePosterStore();
    const exportRef = useRef<HTMLDivElement>(null);

    const handleRegenerate = async () => {
        if (!prompt && !url) return;
        setIsGenerating(true);
        const res = await generatePosters({
            prompt: prompt || undefined,
            url: url || undefined,
            platform,
            size,
            tone,
            count: 4,
        });
        setIsGenerating(false);
        if (res.success) setPosters(res.posters);
    };

    const handleCopyCaption = () => {
        if (!selectedPoster) return;
        const text = `${selectedPoster.poster.caption}\n\n${selectedPoster.poster.hashtags.join(' ')}`;
        navigator.clipboard.writeText(text);
    };

    if (!selectedPoster) {
        return (
            <motion.aside
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="flex flex-col gap-4"
            >
                <div className="glass-panel flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 text-3xl">
                        🎨
                    </div>
                    <p className="text-sm text-white/40">
                        Generate posters to see details and export options here.
                    </p>
                </div>
            </motion.aside>
        );
    }

    const {
        poster,
        brand_name,
        business_type,
        tone: posterTone,
        colors,
    } = selectedPoster;

    return (
        <motion.aside
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="flex flex-col gap-4 overflow-y-auto pl-1"
        >
            {/* Brand info */}
            <div className="glass-panel flex flex-col gap-3 p-5">
                <div className="flex items-center gap-3">
                    <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-bold text-black"
                        style={{
                            background: `linear-gradient(135deg, ${colors[1] ?? '#38bdf8'}, ${colors[2] ?? '#facc15'})`,
                        }}
                    >
                        {brand_name.charAt(0)}
                    </div>
                    <div>
                        <div className="text-sm font-semibold text-white">
                            {brand_name}
                        </div>
                        <div className="text-xs text-white/40">
                            {business_type}
                        </div>
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    {colors.map((c) => (
                        <div
                            key={c}
                            className="h-6 w-6 shrink-0 rounded-full border border-white/20"
                            style={{ background: c }}
                            title={c}
                        />
                    ))}
                </div>
            </div>

            {/* Caption */}
            <div className="glass-panel flex flex-col gap-3 p-5">
                <h2 className="text-sm font-semibold tracking-widest text-white/60 uppercase">
                    Caption
                </h2>
                <p className="text-sm leading-relaxed text-white/80">
                    {poster.caption}
                </p>
                <div className="flex flex-wrap gap-1.5">
                    {poster.hashtags.map((tag) => (
                        <span
                            key={tag}
                            className="rounded-full bg-sky-400/10 px-2 py-0.5 text-xs font-medium text-sky-400"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
                <button
                    onClick={handleCopyCaption}
                    className="mt-1 flex items-center gap-2 text-sm text-white/50 transition hover:text-white/80"
                >
                    <Copy className="h-3.5 w-3.5" /> Copy caption + hashtags
                </button>
            </div>

            {/* Poster text details */}
            <div className="glass-panel flex flex-col gap-2.5 p-5">
                <h2 className="text-sm font-semibold tracking-widest text-white/60 uppercase">
                    Content
                </h2>
                <div>
                    <div className="mb-0.5 text-[10px] tracking-wider text-white/40 uppercase">
                        Headline
                    </div>
                    <div className="text-sm font-semibold text-white">
                        {poster.headline}
                    </div>
                </div>
                <div>
                    <div className="mb-0.5 text-[10px] tracking-wider text-white/40 uppercase">
                        Subtitle
                    </div>
                    <div className="text-sm text-white/70">
                        {poster.subtitle}
                    </div>
                </div>
                <div>
                    <div className="mb-0.5 text-[10px] tracking-wider text-white/40 uppercase">
                        CTA
                    </div>
                    <span
                        className="rounded-full px-3 py-1 text-sm font-bold text-black"
                        style={{
                            background: `linear-gradient(135deg, ${colors[1] ?? '#38bdf8'}, ${colors[2] ?? '#facc15'})`,
                        }}
                    >
                        {poster.cta}
                    </span>
                </div>
                <div>
                    <div className="mb-0.5 text-[10px] tracking-wider text-white/40 uppercase">
                        Tone
                    </div>
                    <div className="text-sm text-white/60 capitalize">
                        {posterTone}
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="glass-panel flex flex-col gap-2.5 p-5">
                <h2 className="text-sm font-semibold tracking-widest text-white/60 uppercase">
                    Export
                </h2>
                <button
                    onClick={() => setIsExportModalOpen(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-sky-400/30 bg-gradient-to-r from-sky-500/30 to-violet-500/30 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
                >
                    <Download className="h-4 w-4" /> Download Poster
                </button>
                <button
                    onClick={handleRegenerate}
                    disabled={isGenerating}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm text-white/70 transition hover:bg-white/10 disabled:opacity-40"
                >
                    <RefreshCw className="h-4 w-4" /> Regenerate
                </button>
                <button
                    onClick={handleCopyCaption}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm text-white/70 transition hover:bg-white/10"
                >
                    <Share2 className="h-4 w-4" /> Copy Caption
                </button>
            </div>

            {/* Hidden export node */}
            <div
                className="pointer-events-none fixed -top-[9999px] -left-[9999px]"
                ref={exportRef}
            >
                <PosterTemplate poster={selectedPoster} scale={1} forExport />
            </div>
        </motion.aside>
    );
}
