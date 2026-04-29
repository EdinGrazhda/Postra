import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Plus,
    Trash2,
    Instagram,
    Facebook,
    Linkedin,
    Music2,
    ImageIcon,
} from 'lucide-react';
import { PosterTemplate } from '@/components/poster/PosterTemplate';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { PosterData, Platform } from '@/types/poster';

interface Post {
    id: number;
    brand_name: string | null;
    platform: Platform;
    size: string;
    tone: string;
    template: string;
    colors: string[];
    poster_data: PosterData['poster'];
    prompt: string | null;
    url: string | null;
    status: string | null;
    created_at: string;
}

interface Props {
    posts: Post[];
}

const PLATFORM_ICON: Record<Platform, React.ReactNode> = {
    instagram: <Instagram className="h-3.5 w-3.5" />,
    facebook: <Facebook className="h-3.5 w-3.5" />,
    linkedin: <Linkedin className="h-3.5 w-3.5" />,
    tiktok: <Music2 className="h-3.5 w-3.5" />,
};

const PLATFORM_LABELS: Record<Platform, string> = {
    instagram: 'Instagram',
    facebook: 'Facebook',
    linkedin: 'LinkedIn',
    tiktok: 'TikTok',
};

const FILTER_TABS = [
    { value: 'all', label: 'All' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'tiktok', label: 'TikTok' },
] as const;

function toPosterData(post: Post): PosterData {
    return {
        id: String(post.id),
        brand_name: post.brand_name ?? 'Brand',
        business_type: 'Business',
        tone: post.tone,
        colors: post.colors ?? ['#0F172A', '#38BDF8', '#FACC15'],
        poster: post.poster_data,
        platform: post.platform,
        size: post.size as PosterData['size'],
        template: post.template as PosterData['template'],
    };
}

function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

export default function PostsIndex({ posts }: Props) {
    const [activeFilter, setActiveFilter] = useState<'all' | Platform>('all');
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const filtered =
        activeFilter === 'all'
            ? posts
            : posts.filter((p) => p.platform === activeFilter);

    const stats = {
        total: posts.length,
        instagram: posts.filter((p) => p.platform === 'instagram').length,
        facebook: posts.filter((p) => p.platform === 'facebook').length,
        linkedin: posts.filter((p) => p.platform === 'linkedin').length,
        tiktok: posts.filter((p) => p.platform === 'tiktok').length,
    };

    const handleDelete = (id: number) => {
        if (!confirm('Delete this post?')) return;
        setDeletingId(id);
        router.delete(`/posts/${id}`, {
            preserveScroll: true,
            onFinish: () => setDeletingId(null),
        });
    };

    return (
        <>
            <Head title="My Posts" />
            <div className="flex flex-col gap-6 p-6">
                {/* ── Header ── */}
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            My Posts
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {stats.total} {stats.total === 1 ? 'post' : 'posts'}{' '}
                            saved
                        </p>
                    </div>
                    <Button asChild>
                        <a href="/posts/create">
                            <Plus className="mr-2 h-4 w-4" />
                            Create Post
                        </a>
                    </Button>
                </div>

                {/* ── Stats ── */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {(
                        [
                            'instagram',
                            'facebook',
                            'linkedin',
                            'tiktok',
                        ] as Platform[]
                    ).map((p) => (
                        <div
                            key={p}
                            className="flex items-center gap-3 rounded-xl border bg-card p-4"
                        >
                            <span className="text-muted-foreground">
                                {PLATFORM_ICON[p]}
                            </span>
                            <div>
                                <p className="text-xl font-bold">{stats[p]}</p>
                                <p className="text-xs text-muted-foreground">
                                    {PLATFORM_LABELS[p]}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Filter Tabs ── */}
                <div className="flex flex-wrap gap-2">
                    {FILTER_TABS.map((tab) => (
                        <button
                            key={tab.value}
                            onClick={() =>
                                setActiveFilter(
                                    tab.value as typeof activeFilter,
                                )
                            }
                            className={[
                                'rounded-full border px-4 py-1.5 text-sm font-medium transition',
                                activeFilter === tab.value
                                    ? 'border-primary bg-primary text-primary-foreground'
                                    : 'border-border bg-background text-muted-foreground hover:bg-accent',
                            ].join(' ')}
                        >
                            {tab.label}
                            {tab.value !== 'all' && (
                                <span className="ml-1.5 opacity-60">
                                    {stats[tab.value as Platform]}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* ── Grid ── */}
                {filtered.length === 0 ? (
                    <EmptyState hasAny={posts.length > 0} />
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"
                    >
                        {filtered.map((post) => (
                            <motion.div
                                key={post.id}
                                layout
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="group relative flex flex-col gap-2"
                            >
                                {/* Poster thumbnail */}
                                <div className="relative overflow-hidden rounded-xl border bg-muted">
                                    <div
                                        style={{
                                            width: '100%',
                                            paddingBottom:
                                                post.size === 'story'
                                                    ? '177.7%'
                                                    : post.size === 'banner'
                                                      ? '52.2%'
                                                      : '100%',
                                            position: 'relative',
                                            overflow: 'hidden',
                                        }}
                                    >
                                        <div
                                            style={{
                                                position: 'absolute',
                                                top: 0,
                                                left: 0,
                                                transformOrigin: 'top left',
                                                transform: `scale(${post.size === 'story' ? 0.185 : 0.25})`,
                                                pointerEvents: 'none',
                                            }}
                                        >
                                            <PosterTemplate
                                                poster={toPosterData(post)}
                                                scale={
                                                    post.size === 'story'
                                                        ? 0.185
                                                        : 0.25
                                                }
                                            />
                                        </div>
                                    </div>

                                    {/* Delete overlay */}
                                    <button
                                        onClick={() => handleDelete(post.id)}
                                        disabled={deletingId === post.id}
                                        className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-destructive/90 text-destructive-foreground opacity-0 transition group-hover:opacity-100 disabled:opacity-50"
                                        title="Delete post"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>

                                {/* Meta */}
                                <div className="flex items-center justify-between px-0.5">
                                    <div className="flex items-center gap-1.5">
                                        <Badge
                                            variant="secondary"
                                            className="gap-1 capitalize"
                                        >
                                            {PLATFORM_ICON[post.platform]}
                                            {PLATFORM_LABELS[post.platform]}
                                        </Badge>
                                        <Badge
                                            variant="outline"
                                            className="text-xs capitalize"
                                        >
                                            {post.size}
                                        </Badge>
                                    </div>
                                    <span className="text-xs text-muted-foreground">
                                        {formatDate(post.created_at)}
                                    </span>
                                </div>

                                {post.brand_name && (
                                    <p className="truncate px-0.5 text-sm font-medium">
                                        {post.brand_name}
                                    </p>
                                )}
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </div>
        </>
    );
}

function EmptyState({ hasAny }: { hasAny: boolean }) {
    return (
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed py-24 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
                <ImageIcon className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
                <p className="font-semibold">
                    {hasAny ? 'No posts match this filter' : 'No posts yet'}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                    {hasAny
                        ? 'Try selecting a different platform'
                        : 'Generate your first post and save it here'}
                </p>
            </div>
            {!hasAny && (
                <Button asChild>
                    <a href="/posts/create">
                        <Plus className="mr-2 h-4 w-4" />
                        Create your first post
                    </a>
                </Button>
            )}
        </div>
    );
}

PostsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'My Posts', href: '/posts' },
    ],
};
