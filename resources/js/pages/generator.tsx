import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Layers } from 'lucide-react';
import { usePosterStore } from '@/store/usePosterStore';
import { GeneratorSidebar } from '@/components/GeneratorSidebar';
import { InfoPanel } from '@/components/InfoPanel';
import { ExportModal } from '@/components/ExportModal';
import { PosterTemplate } from '@/components/poster/PosterTemplate';

interface GeneratorProps {
    prompt?: string;
    url?: string;
}

export default function Generator({ prompt = '', url = '' }: GeneratorProps) {
    const {
        setPrompt,
        setUrl,
        posters,
        activePosterIndex,
        setActivePosterIndex,
        setSelectedPoster,
    } = usePosterStore();

    // Pre-fill from URL params passed via Inertia
    useEffect(() => {
        if (prompt) setPrompt(prompt);
        if (url) setUrl(url);
    }, [prompt, url, setPrompt, setUrl]);

    const handleSelectPoster = (index: number) => {
        setActivePosterIndex(index);
        setSelectedPoster(posters[index] ?? null);
    };

    return (
        <div className="flex h-screen flex-col overflow-hidden bg-[#050810] text-white">
            {/* Gradient orbs */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute top-[-10%] left-[5%] h-[500px] w-[500px] rounded-full bg-sky-500/6 blur-[130px]" />
                <div className="absolute right-[10%] bottom-[-5%] h-[400px] w-[400px] rounded-full bg-violet-500/6 blur-[110px]" />
            </div>

            {/* Header */}
            <header className="relative z-10 flex shrink-0 items-center justify-between border-b border-white/5 px-6 py-4">
                <a
                    href="/"
                    className="flex items-center gap-2.5 transition hover:opacity-80"
                >
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 to-violet-600">
                        <Layers className="h-3.5 w-3.5 text-white" />
                    </div>
                    <span className="font-bold tracking-tight">Postra</span>
                </a>
                <div className="text-sm text-white/30">AI Poster Generator</div>
                <div className="flex items-center gap-2">
                    <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                    <span className="text-xs text-white/30">Ready</span>
                </div>
            </header>

            {/* Main layout */}
            <div className="flex flex-1 gap-0 overflow-hidden">
                {/* Sidebar */}
                <div className="flex w-80 shrink-0 flex-col gap-4 overflow-y-auto border-r border-white/5 p-4">
                    <GeneratorSidebar />
                </div>

                {/* Poster grid */}
                <div className="relative flex-1 overflow-y-auto">
                    {posters.length === 0 ? (
                        <EmptyState />
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.4 }}
                            className="grid grid-cols-2 gap-5 p-6 xl:grid-cols-3"
                        >
                            {posters.map((poster, i) => {
                                const isActive = i === activePosterIndex;
                                const baseW =
                                    poster.size === 'story' ? 540 : 1080;
                                const baseH =
                                    poster.size === 'story' ? 960 : 1080;
                                // Fit inside a 280px-wide preview
                                const previewW = 280;
                                const scale = previewW / baseW;
                                const previewH = baseH * scale;
                                return (
                                    <motion.button
                                        key={poster.id}
                                        initial={{ opacity: 0, y: 24 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{
                                            delay: i * 0.07,
                                            type: 'spring',
                                            stiffness: 200,
                                            damping: 20,
                                        }}
                                        onClick={() => handleSelectPoster(i)}
                                        className={`group relative flex flex-col items-center rounded-2xl border p-3 transition-all focus:outline-none ${
                                            isActive
                                                ? 'border-sky-400/60 bg-sky-400/8 shadow-lg shadow-sky-500/15'
                                                : 'border-white/8 bg-white/2 hover:border-white/20 hover:bg-white/4'
                                        }`}
                                    >
                                        {/* Poster preview */}
                                        <div
                                            className="overflow-hidden rounded-xl"
                                            style={{
                                                width: previewW,
                                                height: previewH,
                                            }}
                                        >
                                            <PosterTemplate
                                                poster={poster}
                                                scale={scale}
                                            />
                                        </div>

                                        {/* Card footer */}
                                        <div className="mt-3 flex w-full items-center justify-between px-1">
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className="h-2 w-2 rounded-full"
                                                    style={{
                                                        background:
                                                            poster.colors[1] ??
                                                            '#38BDF8',
                                                    }}
                                                />
                                                <span className="text-xs font-medium text-white/50 capitalize">
                                                    {poster.template}
                                                </span>
                                            </div>
                                            {isActive && (
                                                <span className="rounded-full bg-sky-400/15 px-2 py-0.5 text-[10px] font-semibold text-sky-400">
                                                    Selected
                                                </span>
                                            )}
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </motion.div>
                    )}
                </div>

                {/* Right panel */}
                <div className="flex w-80 shrink-0 flex-col gap-4 overflow-y-auto border-l border-white/5 p-4">
                    <InfoPanel />
                </div>
            </div>

            <ExportModal />
        </div>
    );
}

function EmptyState() {
    return (
        <div className="flex min-h-full items-center justify-center">
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center gap-6 px-8 text-center"
            >
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', damping: 14 }}
                    className="flex h-24 w-24 items-center justify-center rounded-3xl border border-sky-400/20 bg-gradient-to-br from-sky-500/20 to-violet-500/20 text-4xl"
                >
                    🎨
                </motion.div>
                <div>
                    <h2 className="mb-2 text-xl font-bold text-white">
                        Ready to create
                    </h2>
                    <p className="max-w-xs text-sm leading-relaxed text-white/35">
                        Enter a prompt or website URL in the sidebar and click{' '}
                        <span className="font-semibold text-sky-400">
                            Generate Posters
                        </span>{' '}
                        to see your designs here.
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
