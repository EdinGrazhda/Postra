import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Image, FileImage, Copy } from 'lucide-react';
import { toPng, toJpeg } from 'html-to-image';
import { usePosterStore } from '@/store/usePosterStore';
import { PosterTemplate } from '@/components/poster/PosterTemplate';

export function ExportModal() {
    const { isExportModalOpen, setIsExportModalOpen, selectedPoster } =
        usePosterStore();
    const exportRef = useRef<HTMLDivElement>(null);

    if (!selectedPoster) return null;

    const doExport = async (format: 'png' | 'jpg') => {
        if (!exportRef.current) return;
        const fn = format === 'png' ? toPng : toJpeg;
        const dataUrl = await fn(exportRef.current, {
            cacheBust: true,
            quality: 0.97,
        });
        const link = document.createElement('a');
        link.download = `${selectedPoster.brand_name.replace(/\s+/g, '-').toLowerCase()}-poster.${format}`;
        link.href = dataUrl;
        link.click();
    };

    const copyCaption = () => {
        const text = `${selectedPoster.poster.caption}\n\n${selectedPoster.poster.hashtags.join(' ')}`;
        navigator.clipboard.writeText(text);
    };

    return (
        <AnimatePresence>
            {isExportModalOpen && (
                <motion.div
                    className="fixed inset-0 z-50 flex items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    {/* Backdrop */}
                    <motion.div
                        className="absolute inset-0 bg-black/70 backdrop-blur-md"
                        onClick={() => setIsExportModalOpen(false)}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    />

                    <motion.div
                        className="glass-panel relative mx-4 flex w-full max-w-lg flex-col gap-6 p-7"
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        transition={{
                            type: 'spring',
                            damping: 20,
                            stiffness: 300,
                        }}
                    >
                        <button
                            onClick={() => setIsExportModalOpen(false)}
                            className="absolute top-4 right-4 text-white/40 transition hover:text-white/80"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        <div>
                            <h2 className="text-xl font-bold text-white">
                                Export Poster
                            </h2>
                            <p className="mt-1 text-sm text-white/40">
                                {selectedPoster.brand_name} —{' '}
                                {selectedPoster.platform} {selectedPoster.size}
                            </p>
                        </div>

                        {/* Preview thumbnail */}
                        <div className="flex max-h-64 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black/40">
                            <div
                                style={{
                                    transform: 'scale(0.25)',
                                    transformOrigin: 'top left',
                                    width: '1080px',
                                    height: '1080px',
                                }}
                                className="shrink-0"
                            >
                                <PosterTemplate
                                    poster={selectedPoster}
                                    scale={1}
                                    forExport
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <button
                                onClick={() => doExport('png')}
                                className="flex w-full items-center gap-3 rounded-xl border border-sky-400/30 bg-gradient-to-r from-sky-500/25 to-violet-500/25 px-4 py-3 font-semibold text-white transition hover:brightness-110"
                            >
                                <Image className="h-5 w-5 text-sky-400" />
                                <div className="text-left">
                                    <div className="text-sm">Download PNG</div>
                                    <div className="text-xs text-white/40">
                                        Best for web, transparent background
                                        support
                                    </div>
                                </div>
                                <Download className="ml-auto h-4 w-4 text-white/50" />
                            </button>

                            <button
                                onClick={() => doExport('jpg')}
                                className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-white transition hover:bg-white/10"
                            >
                                <FileImage className="h-5 w-5 text-amber-400" />
                                <div className="text-left">
                                    <div className="text-sm">Download JPG</div>
                                    <div className="text-xs text-white/40">
                                        Smaller file size, great for sharing
                                    </div>
                                </div>
                                <Download className="ml-auto h-4 w-4 text-white/50" />
                            </button>

                            <button
                                onClick={copyCaption}
                                className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-white transition hover:bg-white/10"
                            >
                                <Copy className="h-5 w-5 text-emerald-400" />
                                <div className="text-left">
                                    <div className="text-sm">
                                        Copy Caption + Hashtags
                                    </div>
                                    <div className="max-w-xs truncate text-xs text-white/40">
                                        {selectedPoster.poster.caption}
                                    </div>
                                </div>
                            </button>
                        </div>
                    </motion.div>

                    {/* Hidden full-size export node */}
                    <div
                        className="pointer-events-none fixed -top-[9999px] -left-[9999px]"
                        ref={exportRef}
                    >
                        <PosterTemplate
                            poster={selectedPoster}
                            scale={1}
                            forExport
                        />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
