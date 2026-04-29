import { Head, router } from '@inertiajs/react';
import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Save, CheckCircle2, Layers } from 'lucide-react';
import { usePosterStore } from '@/store/usePosterStore';
import { GeneratorSidebar } from '@/components/GeneratorSidebar';
import { PosterTemplate } from '@/components/poster/PosterTemplate';
import { Button } from '@/components/ui/button';
import type { PosterData } from '@/types/poster';

export default function PostsCreate() {
    const {
        posters,
        activePosterIndex,
        setActivePosterIndex,
        setSelectedPoster,
        prompt,
        url,
    } = usePosterStore();

    const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
    const [savingId, setSavingId] = useState<string | null>(null);

    const handleSelectPoster = useCallback(
        (index: number) => {
            setActivePosterIndex(index);
            setSelectedPoster(posters[index] ?? null);
        },
        [posters, setActivePosterIndex, setSelectedPoster],
    );

    const handleSave = useCallback(
        (poster: PosterData) => {
            if (savedIds.has(poster.id) || savingId === poster.id) return;
            setSavingId(poster.id);

            router.post(
                '/posts',
                {
                    brand_name: poster.brand_name,
                    prompt: prompt || null,
                    url: url || null,
                    platform: poster.platform,
                    size: poster.size,
                    tone: poster.tone,
                    template: poster.template,
                    colors: poster.colors,
                    poster_data: poster.poster,
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                    onSuccess: () => {
                        setSavedIds((prev) => new Set([...prev, poster.id]));
                        setSavingId(null);
                    },
                    onError: () => setSavingId(null),
                },
            );
        },
        [savedIds, savingId, prompt, url],
    );

    return (
        <>
            <Head title="Create Post" />

            <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
                {/* ── Sidebar ── */}
                <aside className="flex w-72 shrink-0 flex-col gap-4 overflow-y-auto border-r p-4">
                    <div className="flex items-center gap-2 pb-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 to-violet-600">
                            <Layers className="h-3.5 w-3.5 text-white" />
                        </div>
                        <span className="font-semibold">
                            AI Poster Generator
                        </span>
                    </div>
                    <GeneratorSidebar />
                </aside>

                {/* ── Main content ── */}
                <main className="flex-1 overflow-y-auto p-6">
                    {posters.length === 0 ? (
                        <EmptyState />
                    ) : (
                        <>
                            <div className="mb-4 flex items-center justify-between">
                                <p className="text-sm text-muted-foreground">
                                    {posters.length} variation
                                    {posters.length !== 1 && 's'} generated
                                    {savedIds.size > 0 &&
                                        ` · ${savedIds.size} saved`}
                                </p>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                        posters.forEach((p) => {
                                            if (!savedIds.has(p.id))
                                                handleSave(p);
                                        })
                                    }
                                >
                                    Save All
                                </Button>
                            </div>

                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.3 }}
                                className="grid grid-cols-2 gap-5 xl:grid-cols-3"
                            >
                                {posters.map((poster, i) => (
                                    <motion.div
                                        key={poster.id}
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.06 }}
                                        className={[
                                            'group flex cursor-pointer flex-col gap-3 rounded-2xl border p-3 transition',
                                            activePosterIndex === i
                                                ? 'border-primary/60 bg-primary/5 ring-1 ring-primary/30'
                                                : 'border-border hover:border-muted-foreground/40',
                                        ].join(' ')}
                                        onClick={() => handleSelectPoster(i)}
                                    >
                                        {/* Thumbnail wrapper */}
                                        <div
                                            className="relative overflow-hidden rounded-xl bg-muted"
                                            style={{
                                                paddingBottom:
                                                    poster.size === 'story'
                                                        ? '177.7%'
                                                        : poster.size ===
                                                            'banner'
                                                          ? '52.2%'
                                                          : '100%',
                                            }}
                                        >
                                            <div
                                                style={{
                                                    position: 'absolute',
                                                    top: 0,
                                                    left: 0,
                                                    transformOrigin: 'top left',
                                                    transform: `scale(${poster.size === 'story' ? 0.18 : 0.25})`,
                                                    pointerEvents: 'none',
                                                }}
                                            >
                                                <PosterTemplate
                                                    poster={poster}
                                                    scale={
                                                        poster.size === 'story'
                                                            ? 0.18
                                                            : 0.25
                                                    }
                                                />
                                            </div>
                                        </div>

                                        {/* Poster info */}
                                        <div className="flex items-center justify-between gap-2 px-0.5">
                                            <div>
                                                <p className="truncate text-sm font-semibold">
                                                    {poster.poster.headline}
                                                </p>
                                                <p className="text-xs text-muted-foreground capitalize">
                                                    {poster.template} ·{' '}
                                                    {poster.platform}
                                                </p>
                                            </div>

                                            {/* Save button */}
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleSave(poster);
                                                }}
                                                disabled={
                                                    savingId === poster.id ||
                                                    savedIds.has(poster.id)
                                                }
                                                className={[
                                                    'flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition',
                                                    savedIds.has(poster.id)
                                                        ? 'cursor-default bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                                        : 'bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-60',
                                                ].join(' ')}
                                            >
                                                {savedIds.has(poster.id) ? (
                                                    <>
                                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                                        Saved
                                                    </>
                                                ) : savingId === poster.id ? (
                                                    'Saving…'
                                                ) : (
                                                    <>
                                                        <Save className="h-3.5 w-3.5" />
                                                        Save
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>
                        </>
                    )}
                </main>
            </div>
        </>
    );
}

function EmptyState() {
    return (
        <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/20 to-violet-500/20">
                <Layers className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="font-semibold">Ready to create</p>
            <p className="max-w-xs text-sm text-muted-foreground">
                Enter a prompt or website URL in the sidebar and click{' '}
                <span className="font-medium text-foreground">
                    Generate Posters
                </span>
                .
            </p>
        </div>
    );
}

PostsCreate.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'My Posts', href: '/posts' },
        { title: 'Create Post', href: '/posts/create' },
    ],
};
