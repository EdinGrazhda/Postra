import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import {
    motion,
    AnimatePresence,
    useInView,
    useScroll,
    useTransform,
} from 'framer-motion';
import { router } from '@inertiajs/react';
import {
    Sparkles,
    Zap,
    Globe,
    Layers,
    Link2,
    Brain,
    Palette,
    Boxes,
    Download,
    Check,
    ChevronRight,
    Instagram,
    Twitter,
    Linkedin,
    Facebook,
    MousePointer2,
} from 'lucide-react';

// ─── App demo animation ─────────────────────────────────────────────────────
const DEMO_PROMPTS = [
    {
        text: 'Premium seafood restaurant, dark minimal…',
        brand: 'OceanFresh',
        color: '#38BDF8',
        bg: 'from-slate-900 to-slate-800',
        headline: 'Fresh From The Sea',
        sub: 'Premium Dining Experience',
    },
    {
        text: 'Luxury barber shop post, black & gold…',
        brand: 'EliteCuts',
        color: '#F59E0B',
        bg: 'from-zinc-900 to-yellow-950',
        headline: 'Look Sharp. Feel Sharp.',
        sub: 'Book your session today',
    },
    {
        text: 'Viral gym poster for FitCore Studio…',
        brand: 'FitCore',
        color: '#22C55E',
        bg: 'from-zinc-950 to-green-950',
        headline: 'No Limits. Just Results.',
        sub: 'Start your journey now',
    },
];

type DemoPhase = 'typing' | 'clicking' | 'loading' | 'result' | 'exporting';

function HeroDemoPlayer() {
    const [phase, setPhase] = useState<DemoPhase>('typing');
    const [typed, setTyped] = useState('');
    const [promptIdx, setPromptIdx] = useState(0);
    const [loadStep, setLoadStep] = useState(0);
    const [visibleCards, setVisibleCards] = useState(0);
    const phaseRef = useRef<DemoPhase>('typing');

    const prompt = DEMO_PROMPTS[promptIdx];

    // guard stale closures
    const setPhaseGuarded = (p: DemoPhase) => {
        phaseRef.current = p;
        setPhase(p);
    };

    useEffect(() => {
        let t: ReturnType<typeof setTimeout>;

        if (phase === 'typing') {
            if (typed.length < prompt.text.length) {
                t = setTimeout(
                    () => setTyped(prompt.text.slice(0, typed.length + 1)),
                    42,
                );
            } else {
                t = setTimeout(() => setPhaseGuarded('clicking'), 600);
            }
        }
        if (phase === 'clicking') {
            t = setTimeout(() => {
                setPhaseGuarded('loading');
                setLoadStep(0);
            }, 400);
        }
        if (phase === 'loading') {
            if (loadStep < 3) {
                t = setTimeout(() => setLoadStep((s) => s + 1), 520);
            } else {
                t = setTimeout(() => {
                    setPhaseGuarded('result');
                    setVisibleCards(0);
                }, 300);
            }
        }
        if (phase === 'result') {
            if (visibleCards < 4) {
                t = setTimeout(() => setVisibleCards((c) => c + 1), 200);
            } else {
                t = setTimeout(() => setPhaseGuarded('exporting'), 1400);
            }
        }
        if (phase === 'exporting') {
            t = setTimeout(() => {
                setPromptIdx((i) => (i + 1) % DEMO_PROMPTS.length);
                setTyped('');
                setVisibleCards(0);
                setLoadStep(0);
                setPhaseGuarded('typing');
            }, 2200);
        }
        return () => clearTimeout(t);
    }, [phase, typed, loadStep, visibleCards, prompt]);

    const loadLabels = [
        'Analyzing brand…',
        'Choosing templates…',
        'Rendering posters…',
        'Done!',
    ];
    const cardColors = [prompt.color, '#A855F7', '#F43F5E', '#F59E0B'];

    return (
        <div className="relative mx-auto w-full max-w-5xl px-4">
            {/* Browser chrome */}
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0f1a] shadow-2xl shadow-black/60">
                {/* Title bar */}
                <div className="flex items-center gap-2 border-b border-white/6 bg-white/3 px-4 py-3">
                    <div className="flex gap-1.5">
                        <div className="h-3 w-3 rounded-full bg-rose-500/60" />
                        <div className="h-3 w-3 rounded-full bg-amber-400/60" />
                        <div className="h-3 w-3 rounded-full bg-emerald-500/60" />
                    </div>
                    <div className="mx-4 flex-1">
                        <div className="rounded-lg border border-white/8 bg-white/5 px-3 py-1 text-center text-xs text-white/25">
                            postra.app/generator
                        </div>
                    </div>
                    <div className="w-16" />
                </div>

                {/* App layout */}
                <div className="flex h-[420px]">
                    {/* Sidebar */}
                    <div className="flex w-64 shrink-0 flex-col gap-4 border-r border-white/6 bg-white/2 p-4">
                        <div className="text-[10px] font-semibold tracking-wider text-white/30 uppercase">
                            Prompt
                        </div>

                        {/* Prompt textarea */}
                        <div className="relative min-h-[80px] rounded-xl border border-white/10 bg-white/5 p-3 text-sm leading-relaxed text-white/80">
                            {typed}
                            <AnimatePresence>
                                {phase === 'typing' && (
                                    <motion.span
                                        key="cursor"
                                        initial={{ opacity: 1 }}
                                        animate={{ opacity: [1, 0, 1] }}
                                        transition={{
                                            repeat: Infinity,
                                            duration: 0.9,
                                        }}
                                        className="ml-0.5 inline-block h-4 w-0.5 bg-sky-400 align-middle"
                                    />
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Platform pill */}
                        <div className="flex items-center gap-2">
                            <div className="flex-1 rounded-lg border border-white/8 bg-white/4 px-2.5 py-1.5 text-xs text-white/35">
                                Instagram
                            </div>
                            <div className="flex-1 rounded-lg border border-white/8 bg-white/4 px-2.5 py-1.5 text-xs text-white/35">
                                1080×1080
                            </div>
                        </div>

                        {/* Generate button */}
                        <motion.button
                            animate={
                                phase === 'clicking'
                                    ? { scale: [1, 0.93, 1.04, 1] }
                                    : {}
                            }
                            transition={{ duration: 0.35 }}
                            className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-black shadow-lg"
                            style={{
                                background: `linear-gradient(90deg, ${prompt.color}, #A855F7)`,
                            }}
                        >
                            {phase === 'loading' ||
                            phase === 'result' ||
                            phase === 'exporting' ? (
                                <>
                                    <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-black/30 border-t-black" />{' '}
                                    Generating…
                                </>
                            ) : (
                                <>
                                    <Sparkles className="h-3.5 w-3.5" />{' '}
                                    Generate
                                </>
                            )}
                        </motion.button>

                        {/* Loading steps */}
                        <AnimatePresence>
                            {(phase === 'loading' ||
                                phase === 'result' ||
                                phase === 'exporting') && (
                                <motion.div
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    className="flex flex-col gap-1.5"
                                >
                                    {loadLabels.map((label, i) => (
                                        <motion.div
                                            key={label}
                                            initial={{ opacity: 0 }}
                                            animate={{
                                                opacity:
                                                    i <= loadStep ? 1 : 0.2,
                                            }}
                                            className="flex items-center gap-2 text-xs"
                                        >
                                            <div
                                                className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full"
                                                style={{
                                                    background:
                                                        i <= loadStep
                                                            ? `${prompt.color}25`
                                                            : 'transparent',
                                                    border: `1px solid ${i <= loadStep ? prompt.color + '60' : '#ffffff15'}`,
                                                }}
                                            >
                                                {i < loadStep && (
                                                    <Check
                                                        className="h-2 w-2"
                                                        style={{
                                                            color: prompt.color,
                                                        }}
                                                    />
                                                )}
                                                {i === loadStep &&
                                                    phase === 'loading' && (
                                                        <div
                                                            className="h-1.5 w-1.5 animate-pulse rounded-full"
                                                            style={{
                                                                background:
                                                                    prompt.color,
                                                            }}
                                                        />
                                                    )}
                                            </div>
                                            <span
                                                style={{
                                                    color:
                                                        i <= loadStep
                                                            ? 'rgba(255,255,255,0.65)'
                                                            : 'rgba(255,255,255,0.2)',
                                                }}
                                            >
                                                {label}
                                            </span>
                                        </motion.div>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Canvas area */}
                    <div className="flex flex-1 flex-col">
                        {/* Canvas top bar */}
                        <div className="flex items-center justify-between border-b border-white/6 px-4 py-2.5">
                            <span className="text-xs text-white/25">
                                {phase === 'result' || phase === 'exporting'
                                    ? `${visibleCards} poster${visibleCards !== 1 ? 's' : ''} generated`
                                    : 'Canvas'}
                            </span>
                            <div className="flex gap-1.5">
                                {['3D', 'Grid', 'List'].map((v) => (
                                    <div
                                        key={v}
                                        className={`rounded px-2 py-0.5 text-[10px] ${v === '3D' ? 'bg-white/10 text-white/60' : 'text-white/20'}`}
                                    >
                                        {v}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Poster cards area */}
                        <div className="relative flex flex-1 items-center justify-center gap-4 overflow-hidden p-6">
                            <AnimatePresence>
                                {(phase === 'result' ||
                                    phase === 'exporting') &&
                                    cardColors
                                        .slice(0, visibleCards)
                                        .map((color, i) => {
                                            const isActive = i === 0;
                                            const scales = [
                                                1, 0.85, 0.75, 0.65,
                                            ];
                                            const rotates = [0, -6, 6, -3];
                                            const zIndexes = [4, 3, 2, 1];
                                            return (
                                                <motion.div
                                                    key={i}
                                                    initial={{
                                                        opacity: 0,
                                                        y: 30,
                                                        scale: 0.85,
                                                        rotate: rotates[i],
                                                    }}
                                                    animate={{
                                                        opacity: 1,
                                                        y: 0,
                                                        scale: scales[i],
                                                        rotate: rotates[i],
                                                    }}
                                                    exit={{
                                                        opacity: 0,
                                                        scale: 0.8,
                                                    }}
                                                    transition={{
                                                        type: 'spring',
                                                        stiffness: 220,
                                                        damping: 20,
                                                    }}
                                                    style={{
                                                        zIndex: zIndexes[i],
                                                        marginLeft:
                                                            i > 0 ? -56 : 0,
                                                        transformOrigin:
                                                            'bottom center',
                                                    }}
                                                    className="relative h-[190px] w-[140px] shrink-0 overflow-hidden rounded-xl border border-white/12"
                                                >
                                                    {/* Poster face */}
                                                    <div
                                                        className={`absolute inset-0 bg-gradient-to-br ${prompt.bg}`}
                                                    />
                                                    <div className="absolute inset-0 flex flex-col justify-end p-3">
                                                        <div
                                                            className="mb-1 text-[8px] font-bold tracking-widest uppercase"
                                                            style={{ color }}
                                                        >
                                                            {prompt.brand}
                                                        </div>
                                                        <div className="mb-1 text-[11px] leading-tight font-black text-white">
                                                            {prompt.headline}
                                                        </div>
                                                        <div className="text-[8px] text-white/40">
                                                            {prompt.sub}
                                                        </div>
                                                        <div
                                                            className="mt-2 h-[1px] w-8"
                                                            style={{
                                                                background:
                                                                    color,
                                                            }}
                                                        />
                                                    </div>
                                                    {/* glow */}
                                                    {isActive && (
                                                        <div
                                                            className="pointer-events-none absolute inset-0 rounded-xl"
                                                            style={{
                                                                boxShadow: `0 0 28px ${color}50, inset 0 0 0 1px ${color}40`,
                                                            }}
                                                        />
                                                    )}
                                                </motion.div>
                                            );
                                        })}
                            </AnimatePresence>

                            {/* Idle state */}
                            {(phase === 'typing' ||
                                phase === 'clicking' ||
                                phase === 'loading') && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                                    {phase === 'loading' ? (
                                        <>
                                            <div className="flex gap-2">
                                                {[0, 1, 2].map((i) => (
                                                    <motion.div
                                                        key={i}
                                                        animate={{
                                                            y: [0, -10, 0],
                                                            opacity: [
                                                                0.3, 1, 0.3,
                                                            ],
                                                        }}
                                                        transition={{
                                                            repeat: Infinity,
                                                            duration: 0.9,
                                                            delay: i * 0.18,
                                                        }}
                                                        className="h-2 w-2 rounded-full"
                                                        style={{
                                                            background:
                                                                prompt.color,
                                                        }}
                                                    />
                                                ))}
                                            </div>
                                            <span className="text-xs text-white/25">
                                                {
                                                    loadLabels[
                                                        Math.min(loadStep, 3)
                                                    ]
                                                }
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <Boxes className="h-10 w-10 text-white/8" />
                                            <span className="text-xs text-white/15">
                                                Posters will appear here
                                            </span>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right info panel */}
                    <div className="flex w-52 shrink-0 flex-col gap-3 border-l border-white/6 bg-white/2 p-4">
                        <div className="text-[10px] font-semibold tracking-wider text-white/30 uppercase">
                            Poster info
                        </div>
                        <AnimatePresence mode="wait">
                            {phase === 'result' || phase === 'exporting' ? (
                                <motion.div
                                    key="info"
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                    className="flex flex-col gap-2.5"
                                >
                                    <div className="flex items-center gap-2">
                                        <div
                                            className="h-6 w-6 rounded-lg"
                                            style={{
                                                background: `${prompt.color}25`,
                                                border: `1px solid ${prompt.color}40`,
                                            }}
                                        />
                                        <span className="text-xs font-bold text-white/65">
                                            {prompt.brand}
                                        </span>
                                    </div>
                                    {[
                                        ['Template', 'Dark Premium'],
                                        ['Platform', 'Instagram'],
                                        ['Size', '1080×1080'],
                                        ['Tone', 'Premium'],
                                    ].map(([k, v]) => (
                                        <div
                                            key={k}
                                            className="flex flex-col gap-0.5"
                                        >
                                            <span className="text-[10px] text-white/25">
                                                {k}
                                            </span>
                                            <span className="text-xs font-medium text-white/55">
                                                {v}
                                            </span>
                                        </div>
                                    ))}
                                    <motion.div
                                        animate={
                                            phase === 'exporting'
                                                ? {
                                                      scale: [1, 1.04, 1],
                                                      boxShadow: [
                                                          `0 0 0 0 ${prompt.color}00`,
                                                          `0 0 16px 4px ${prompt.color}50`,
                                                          `0 0 0 0 ${prompt.color}00`,
                                                      ],
                                                  }
                                                : {}
                                        }
                                        transition={{
                                            repeat:
                                                phase === 'exporting'
                                                    ? Infinity
                                                    : 0,
                                            duration: 1.2,
                                        }}
                                        className="mt-1 flex w-full cursor-default items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold"
                                        style={{
                                            background: `${prompt.color}20`,
                                            border: `1px solid ${prompt.color}40`,
                                            color: prompt.color,
                                        }}
                                    >
                                        <Download className="h-3 w-3" /> Export
                                        PNG
                                    </motion.div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="empty"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="flex flex-1 items-center justify-center"
                                >
                                    <span className="text-center text-xs text-white/12">
                                        Select a poster to see details
                                    </span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Mouse cursor actor */}
            <AnimatePresence>
                {phase === 'clicking' && (
                    <motion.div
                        key="cursor"
                        initial={{ opacity: 0, x: 60, y: -40 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        className="pointer-events-none absolute bottom-[130px] left-[196px] z-20"
                    >
                        <MousePointer2
                            className="h-5 w-5 text-white drop-shadow-lg"
                            fill="white"
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ─── Typing animation hook ────────────────────────────────────────────────────
function useTypingEffect(phrases: string[], speed = 55, pause = 1800) {
    const [displayed, setDisplayed] = useState('');
    const [phraseIdx, setPhraseIdx] = useState(0);
    const [charIdx, setCharIdx] = useState(0);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        const current = phrases[phraseIdx];
        let timer: ReturnType<typeof setTimeout>;
        if (!deleting && charIdx <= current.length) {
            timer = setTimeout(() => {
                setDisplayed(current.slice(0, charIdx));
                setCharIdx((c) => c + 1);
            }, speed);
        } else if (!deleting && charIdx > current.length) {
            timer = setTimeout(() => setDeleting(true), pause);
        } else if (deleting && charIdx >= 0) {
            timer = setTimeout(() => {
                setDisplayed(current.slice(0, charIdx));
                setCharIdx((c) => c - 1);
            }, speed / 2);
        } else {
            setDeleting(false);
            setPhraseIdx((i) => (i + 1) % phrases.length);
        }
        return () => clearTimeout(timer);
    }, [charIdx, deleting, phraseIdx, phrases, speed, pause]);

    return displayed;
}

// ─── Scroll-reveal wrapper ────────────────────────────────────────────────────
function Reveal({
    children,
    delay = 0,
    direction = 'up',
    className = '',
}: {
    children: React.ReactNode;
    delay?: number;
    direction?: 'up' | 'left' | 'right' | 'none';
    className?: string;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true, margin: '-60px' });
    const offsets: Record<string, object> = {
        up: { y: 40 },
        left: { x: -40 },
        right: { x: 40 },
        none: {},
    };
    return (
        <motion.div
            ref={ref}
            className={className}
            initial={{ opacity: 0, ...offsets[direction] }}
            animate={inView ? { opacity: 1, x: 0, y: 0 } : {}}
            transition={{
                duration: 0.65,
                delay,
                ease: [0.21, 1.02, 0.73, 1.0],
            }}
        >
            {children}
        </motion.div>
    );
}

// ─── Animated prompt preview ──────────────────────────────────────────────────
function PromptPreview() {
    const text = useTypingEffect([
        'Create a premium Instagram poster for a seafood restaurant',
        'Design a luxury barber shop post with black & gold colors',
        'Make a viral gym poster for a fitness studio',
    ]);
    return (
        <div className="flex flex-col gap-3 p-5">
            <div className="mb-1 flex items-center gap-2">
                <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                <span className="text-xs text-white/30">Prompt input</span>
            </div>
            <div className="flex min-h-[72px] items-start rounded-xl border border-white/10 bg-white/5 p-4">
                <span className="text-sm leading-relaxed text-white/80">
                    {text}
                </span>
                <span className="mt-0.5 ml-0.5 inline-block h-4 w-0.5 shrink-0 animate-pulse bg-sky-400" />
            </div>
            <div className="flex items-center gap-2 text-xs text-white/20">
                <Globe className="h-3 w-3" /> or paste https://yourbrand.com
            </div>
        </div>
    );
}

// ─── AI analysis preview ──────────────────────────────────────────────────────
function AIPreview() {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true });
    const items = [
        { label: 'Brand name', value: 'OceanFresh' },
        { label: 'Business type', value: 'Seafood Restaurant' },
        { label: 'Tone', value: 'Fresh, Premium' },
        { label: 'Headline', value: 'Fresh Taste From Sea' },
        { label: 'CTA', value: 'Order Now' },
    ];
    return (
        <div ref={ref} className="flex flex-col gap-2 p-5">
            <div className="mb-2 flex items-center gap-2">
                <Brain className="h-3.5 w-3.5 text-violet-400" />
                <span className="text-xs text-white/30">
                    AI extracting brand data…
                </span>
            </div>
            {items.map((item, i) => (
                <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -10 }}
                    animate={inView ? { opacity: 1, x: 0 } : {}}
                    transition={{ delay: i * 0.12 }}
                    className="flex items-center justify-between border-b border-white/5 py-1.5 last:border-0"
                >
                    <span className="text-xs text-white/30">{item.label}</span>
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-white/70">
                            {item.value}
                        </span>
                        <Check className="h-3 w-3 shrink-0 text-emerald-400" />
                    </div>
                </motion.div>
            ))}
            <div className="mt-2 flex gap-1.5">
                {['#0F172A', '#38BDF8', '#FACC15'].map((c) => (
                    <div key={c} className="flex items-center gap-1">
                        <div
                            className="h-5 w-5 rounded-full border border-white/20"
                            style={{ background: c }}
                        />
                    </div>
                ))}
                <span className="ml-1 self-center text-[10px] text-white/25">
                    brand colors extracted
                </span>
            </div>
        </div>
    );
}

// ─── Generation preview ───────────────────────────────────────────────────────
function GenerationPreview() {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true });
    const cards = [
        { color: '#38BDF8', label: 'Dark Premium', w: '100%' },
        { color: '#F59E0B', label: 'Gold Bold', w: '82%' },
        { color: '#22C55E', label: 'Vibrant Minimal', w: '66%' },
        { color: '#A855F7', label: 'Luxury Gradient', w: '52%' },
    ];
    return (
        <div ref={ref} className="flex flex-col gap-3 p-5">
            <div className="mb-1 flex items-center gap-2">
                <Palette className="h-3.5 w-3.5 text-amber-400" />
                <span className="text-xs text-white/30">
                    Generating 4 variations…
                </span>
            </div>
            <div className="flex flex-col gap-2.5">
                {cards.map((c, i) => (
                    <motion.div
                        key={c.label}
                        initial={{ width: 0, opacity: 0 }}
                        animate={inView ? { width: c.w, opacity: 1 } : {}}
                        transition={{
                            delay: i * 0.18,
                            duration: 0.6,
                            ease: 'easeOut',
                        }}
                        className="flex h-8 items-center overflow-hidden rounded-lg px-3"
                        style={{
                            background: `linear-gradient(90deg, ${c.color}22, ${c.color}08)`,
                            border: `1px solid ${c.color}30`,
                        }}
                    >
                        <span
                            className="text-xs font-medium whitespace-nowrap"
                            style={{ color: c.color }}
                        >
                            {c.label}
                        </span>
                    </motion.div>
                ))}
            </div>
            <div className="mt-1 flex gap-2">
                {[1, 2, 3, 4].map((n) => (
                    <div
                        key={n}
                        className="flex aspect-square flex-1 items-center justify-center rounded-xl border border-white/8 bg-white/5 text-xs font-bold text-white/20"
                    >
                        {n}
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── 3D preview ───────────────────────────────────────────────────────────────
function ThreeDPreview() {
    const cards3d = [
        { rotate: -18, scale: 0.78, x: -56, color: '#38BDF8', delay: 0.3 },
        { rotate: 0, scale: 1, x: 0, color: '#A855F7', delay: 0 },
        { rotate: 18, scale: 0.78, x: 56, color: '#F59E0B', delay: 0.6 },
    ];
    return (
        <div className="flex flex-col gap-3 p-5">
            <div className="mb-1 flex items-center gap-2">
                <Boxes className="h-3.5 w-3.5 text-sky-400" />
                <span className="text-xs text-white/30">
                    Interactive 3D carousel
                </span>
            </div>
            <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-xl border border-white/8 bg-gradient-to-br from-sky-500/8 to-violet-500/8">
                {cards3d.map((c, i) => (
                    <motion.div
                        key={i}
                        animate={{ y: [0, -6, 0] }}
                        transition={{
                            repeat: Infinity,
                            duration: 2.5 + i * 0.4,
                            ease: 'easeInOut',
                            delay: c.delay,
                        }}
                        style={{
                            position: 'absolute',
                            left: `calc(50% + ${c.x}px)`,
                            transform: `translateX(-50%) rotateY(${c.rotate}deg) scale(${c.scale})`,
                            zIndex: c.rotate === 0 ? 2 : 1,
                            width: 52,
                            height: 70,
                            borderRadius: 8,
                            background: `linear-gradient(145deg, ${c.color}22, ${c.color}08)`,
                            border: `1px solid ${c.color}40`,
                            boxShadow: `0 8px 24px ${c.color}20`,
                        }}
                    />
                ))}
                <div className="absolute right-3 bottom-2 text-[10px] text-white/20">
                    drag to orbit
                </div>
            </div>
            <div className="flex justify-center gap-1.5">
                {[0, 1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className={`rounded-full ${i === 1 ? 'h-1.5 w-5 bg-sky-400' : 'h-1.5 w-1.5 bg-white/15'}`}
                    />
                ))}
            </div>
        </div>
    );
}

// ─── Export preview ───────────────────────────────────────────────────────────
function ExportPreview() {
    const [done, setDone] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true });
    useEffect(() => {
        if (inView) {
            const t = setTimeout(() => setDone(true), 1200);
            return () => clearTimeout(t);
        }
    }, [inView]);
    const actions = [
        {
            label: 'Download PNG',
            sub: '1080×1080 · High quality',
            color: '#38BDF8',
        },
        {
            label: 'Download JPG',
            sub: 'Compressed · Ready to post',
            color: '#F59E0B',
        },
        {
            label: 'Copy Caption + Hashtags',
            sub: 'One click to clipboard',
            color: '#22C55E',
        },
    ];
    return (
        <div ref={ref} className="flex flex-col gap-3 p-5">
            <div className="mb-1 flex items-center gap-2">
                <Download className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-xs text-white/30">Export & share</span>
            </div>
            <div className="flex flex-col gap-2">
                {actions.map((item, i) => (
                    <motion.div
                        key={item.label}
                        initial={{ opacity: 0, x: 10 }}
                        animate={inView ? { opacity: 1, x: 0 } : {}}
                        transition={{ delay: i * 0.15 + 0.2 }}
                        className="flex cursor-default items-center gap-3 rounded-xl border border-white/8 bg-white/4 px-3 py-2.5"
                    >
                        <div
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
                            style={{ background: `${item.color}20` }}
                        >
                            {done ? (
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{
                                        type: 'spring',
                                        stiffness: 400,
                                    }}
                                >
                                    <Check
                                        className="h-3 w-3"
                                        style={{ color: item.color }}
                                    />
                                </motion.div>
                            ) : (
                                <Download
                                    className="h-3 w-3"
                                    style={{ color: item.color }}
                                />
                            )}
                        </div>
                        <div>
                            <div className="text-xs font-semibold text-white/75">
                                {item.label}
                            </div>
                            <div className="text-[10px] text-white/25">
                                {item.sub}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

// ─── Step card ────────────────────────────────────────────────────────────────
function StepCard({
    number,
    icon,
    title,
    description,
    accent,
    preview,
    total,
}: {
    number: number;
    icon: React.ReactNode;
    title: string;
    description: string;
    accent: string;
    preview: React.ReactNode;
    total: number;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true, margin: '-80px' });
    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 50 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, ease: [0.21, 1.02, 0.73, 1.0] }}
            className="group relative flex flex-col items-stretch gap-0 lg:flex-row"
        >
            {/* Step number + connector line */}
            <div className="hidden w-20 shrink-0 flex-col items-center pt-8 lg:flex">
                <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border text-sm font-black"
                    style={{
                        background: `${accent}18`,
                        borderColor: `${accent}40`,
                        color: accent,
                    }}
                >
                    {String(number).padStart(2, '0')}
                </div>
                {number < total && (
                    <div
                        className="mt-3 w-px flex-1"
                        style={{
                            background: `linear-gradient(to bottom, ${accent}40, transparent)`,
                        }}
                    />
                )}
            </div>
            {/* Content */}
            <div className="flex flex-1 flex-col items-start gap-6 pb-16 lg:flex-row lg:pb-20">
                <div className="flex-1 pt-6">
                    <div
                        className="mb-4 inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold"
                        style={{
                            background: `${accent}12`,
                            borderColor: `${accent}30`,
                            color: accent,
                        }}
                    >
                        {icon} {title}
                    </div>
                    <p className="max-w-sm text-base leading-relaxed text-white/50">
                        {description}
                    </p>
                </div>
                <motion.div
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={inView ? { opacity: 1, scale: 1 } : {}}
                    transition={{ duration: 0.7, delay: 0.15 }}
                    className="w-full shrink-0 overflow-hidden rounded-2xl border border-white/8 bg-white/3 lg:w-96"
                >
                    {preview}
                </motion.div>
            </div>
        </motion.div>
    );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function Welcome() {
    const [input, setInput] = useState('');
    const heroRef = useRef<HTMLDivElement>(null);
    const { scrollY } = useScroll();
    const heroOpacity = useTransform(scrollY, [0, 400], [1, 0.3]);
    const heroY = useTransform(scrollY, [0, 400], [0, -60]);

    const handleGenerate = () => {
        if (!input.trim()) return;
        const isUrl = input.trim().startsWith('http');
        router.visit('/generator', {
            method: 'get',
            data: isUrl ? { url: input.trim() } : { prompt: input.trim() },
        });
    };

    const typedPlaceholder = useTypingEffect(
        [
            'Create an Instagram poster for a seafood restaurant…',
            'Luxury barber shop post, black & gold aesthetic…',
            'Paste https://yourbrand.com',
            'Viral gym poster for FitCore Studio…',
        ],
        48,
        2200,
    );

    const steps = [
        {
            number: 1,
            accent: '#38BDF8',
            icon: <Link2 className="h-3.5 w-3.5" />,
            title: 'Enter Prompt or URL',
            description:
                'Type what you need in plain English — describe the brand, platform, and style. Or paste any website URL and let AI read the brand automatically.',
            preview: <PromptPreview />,
        },
        {
            number: 2,
            accent: '#A855F7',
            icon: <Brain className="h-3.5 w-3.5" />,
            title: 'AI Analyzes Your Brand',
            description:
                'The AI extracts brand name, business type, tone, color palette, headline, and CTA from your input. URL mode also scrapes logo, meta, and OpenGraph images.',
            preview: <AIPreview />,
        },
        {
            number: 3,
            accent: '#F59E0B',
            icon: <Palette className="h-3.5 w-3.5" />,
            title: 'Posters Are Generated',
            description:
                'Up to 6 unique poster variations are created — each with a different template style (bold, minimal, gradient, dark, light), palette, and copy direction.',
            preview: <GenerationPreview />,
        },
        {
            number: 4,
            accent: '#22C55E',
            icon: <Boxes className="h-3.5 w-3.5" />,
            title: 'Explore in 3D',
            description:
                'Poster variations float as 3D cards in an interactive React Three Fiber scene. Drag to orbit, hover to zoom, click to select. Spring physics make it feel alive.',
            preview: <ThreeDPreview />,
        },
        {
            number: 5,
            accent: '#F43F5E',
            icon: <Download className="h-3.5 w-3.5" />,
            title: 'Export & Publish',
            description:
                'Download PNG or JPG at full resolution. Copy the AI-generated caption and hashtag set instantly. Everything is ready to post in seconds.',
            preview: <ExportPreview />,
        },
    ];

    return (
        <div className="min-h-screen overflow-x-hidden bg-[#050810] text-white">
            {/* Ambient orbs */}
            <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
                <div className="absolute top-[-15%] left-[5%] h-[700px] w-[700px] rounded-full bg-sky-500/7 blur-[160px]" />
                <div className="absolute top-[30%] right-[-5%] h-[500px] w-[500px] rounded-full bg-violet-500/7 blur-[140px]" />
                <div className="absolute bottom-[-5%] left-[30%] h-[400px] w-[400px] rounded-full bg-amber-500/5 blur-[120px]" />
            </div>

            {/* Nav */}
            <motion.nav
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative z-20 flex items-center justify-between border-b border-white/5 px-8 py-5 backdrop-blur-sm"
            >
                <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-violet-600 shadow-lg shadow-sky-500/20">
                        <Layers className="h-4 w-4 text-white" />
                    </div>
                    <span className="text-lg font-bold tracking-tight">
                        Postra
                    </span>
                </div>
                <div className="hidden items-center gap-6 text-sm text-white/40 md:flex">
                    <a
                        href="#how-it-works"
                        className="transition hover:text-white/70"
                    >
                        How it works
                    </a>
                    <a
                        href="#platforms"
                        className="transition hover:text-white/70"
                    >
                        Platforms
                    </a>
                    <a
                        href="#features"
                        className="transition hover:text-white/70"
                    >
                        Features
                    </a>
                </div>
                <div className="flex items-center gap-3">
                    <a
                        href="/login"
                        className="px-4 py-2 text-sm text-white/50 transition hover:text-white/80"
                    >
                        Sign in
                    </a>
                    <a
                        href="/register"
                        className="rounded-xl bg-gradient-to-r from-sky-500 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:brightness-110"
                    >
                        Get started free
                    </a>
                </div>
            </motion.nav>

            {/* Hero */}
            <motion.div
                ref={heroRef}
                style={{ opacity: heroOpacity, y: heroY }}
                className="relative z-10 flex flex-col items-center px-4 pt-24 pb-6 text-center"
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                    className="mb-7 inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-300"
                >
                    <Zap className="h-3 w-3" /> AI-Powered · 3D Preview ·
                    One-click Export
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        delay: 0.15,
                        duration: 0.8,
                        ease: [0.21, 1.02, 0.73, 1.0],
                    }}
                    className="mb-7 max-w-4xl text-5xl leading-[0.95] font-black tracking-tight md:text-[76px]"
                >
                    Turn any idea into a{' '}
                    <span className="relative inline-block">
                        <span className="bg-gradient-to-r from-sky-400 via-violet-400 to-amber-400 bg-clip-text text-transparent">
                            stunning poster
                        </span>
                        <motion.span
                            className="absolute right-0 -bottom-1 left-0 h-0.5 rounded-full bg-gradient-to-r from-sky-400 via-violet-400 to-amber-400"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ delay: 0.9, duration: 0.7 }}
                            style={{ transformOrigin: 'left' }}
                        />
                    </span>
                    <br />
                    in seconds
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25, duration: 0.7 }}
                    className="mb-10 max-w-lg text-xl leading-relaxed font-light text-white/45"
                >
                    Describe your brand or paste a URL. AI designs premium
                    social media posters and presents them in an interactive 3D
                    scene.
                </motion.p>

                {/* Input bar */}
                <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.32, duration: 0.6 }}
                    className="mb-5 w-full max-w-2xl"
                >
                    <div className="flex gap-2 rounded-2xl border border-white/10 bg-white/5 p-2 shadow-2xl shadow-black/30 backdrop-blur-xl transition focus-within:border-sky-400/40">
                        <input
                            type="text"
                            placeholder={
                                typedPlaceholder ||
                                'Create an Instagram poster for…'
                            }
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) =>
                                e.key === 'Enter' && handleGenerate()
                            }
                            className="flex-1 bg-transparent px-3 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none"
                        />
                        <button
                            onClick={handleGenerate}
                            disabled={!input.trim()}
                            className="flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-violet-500 px-6 py-2.5 text-sm font-bold text-black shadow-lg shadow-sky-500/20 transition-all hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                            <Sparkles className="h-4 w-4" /> Generate
                        </button>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="flex flex-wrap items-center justify-center gap-5 text-xs text-white/25"
                >
                    {[
                        'No account required',
                        'Works in seconds',
                        'Export in HD',
                    ].map((t) => (
                        <span key={t} className="flex items-center gap-1.5">
                            <Check className="h-3 w-3 text-emerald-400/60" />{' '}
                            {t}
                        </span>
                    ))}
                </motion.div>
            </motion.div>

            {/* App demo animation */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                    delay: 0.45,
                    duration: 0.9,
                    ease: [0.21, 1.02, 0.73, 1.0],
                }}
                className="relative z-10 w-full pt-6 pb-4"
            >
                <HeroDemoPlayer />
            </motion.div>

            {/* Stats */}
            <div className="relative z-10 mx-auto max-w-4xl px-6 py-10">
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    {[
                        {
                            value: '6',
                            label: 'Poster variations',
                            accent: '#38BDF8',
                        },
                        {
                            value: '5',
                            label: 'Design templates',
                            accent: '#A855F7',
                        },
                        {
                            value: '4',
                            label: 'Social platforms',
                            accent: '#F59E0B',
                        },
                        {
                            value: '2s',
                            label: 'Average generation',
                            accent: '#22C55E',
                        },
                    ].map((s, i) => (
                        <Reveal
                            key={s.label}
                            delay={i * 0.08}
                            className="flex flex-col items-center gap-1 rounded-2xl border border-white/7 bg-white/3 p-4"
                        >
                            <span
                                className="text-3xl font-black"
                                style={{ color: s.accent }}
                            >
                                {s.value}
                            </span>
                            <span className="text-center text-xs text-white/35">
                                {s.label}
                            </span>
                        </Reveal>
                    ))}
                </div>
            </div>

            {/* How it works */}
            <section
                id="how-it-works"
                className="relative z-10 mx-auto max-w-5xl px-6 pt-10 pb-4"
            >
                <Reveal className="mb-16 text-center">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-300">
                        <Zap className="h-3 w-3" /> How it works
                    </div>
                    <h2 className="mb-4 text-4xl font-black tracking-tight text-white md:text-5xl">
                        Five steps from idea
                        <br />
                        to ready-to-post
                    </h2>
                    <p className="mx-auto max-w-md text-lg text-white/40">
                        Everything is automated. No design skills needed.
                    </p>
                </Reveal>
                <div className="flex flex-col">
                    {steps.map((step) => (
                        <StepCard
                            key={step.number}
                            {...step}
                            total={steps.length}
                        />
                    ))}
                </div>
            </section>

            {/* Platforms */}
            <section
                id="platforms"
                className="relative z-10 mx-auto max-w-5xl px-6 py-20"
            >
                <Reveal className="mb-12 text-center">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-300">
                        <Globe className="h-3 w-3" /> Platform support
                    </div>
                    <h2 className="mb-3 text-4xl font-black tracking-tight text-white">
                        Every platform, every format
                    </h2>
                    <p className="mx-auto max-w-sm text-base text-white/40">
                        Choose your platform before generating. The AI adapts
                        the layout automatically.
                    </p>
                </Reveal>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    {[
                        {
                            icon: <Instagram className="h-6 w-6" />,
                            label: 'Instagram',
                            sizes: ['1080×1080', '1080×1920', 'Story'],
                            color: '#E1306C',
                        },
                        {
                            icon: <Facebook className="h-6 w-6" />,
                            label: 'Facebook',
                            sizes: ['1200×630', 'Cover', 'Story'],
                            color: '#1877F2',
                        },
                        {
                            icon: <Linkedin className="h-6 w-6" />,
                            label: 'LinkedIn',
                            sizes: ['1200×627', 'Banner', 'Post'],
                            color: '#0A66C2',
                        },
                        {
                            icon: <Twitter className="h-6 w-6" />,
                            label: 'TikTok',
                            sizes: ['1080×1920', 'Cover', 'Post'],
                            color: '#69C9D0',
                        },
                    ].map((p, i) => (
                        <Reveal key={p.label} delay={i * 0.08} direction="up">
                            <div className="flex cursor-default flex-col items-center gap-3 rounded-2xl border border-white/8 bg-white/3 p-5 transition hover:border-white/12 hover:bg-white/5">
                                <div
                                    className="flex h-12 w-12 items-center justify-center rounded-2xl"
                                    style={{
                                        background: `${p.color}18`,
                                        border: `1px solid ${p.color}30`,
                                    }}
                                >
                                    <div style={{ color: p.color }}>
                                        {p.icon}
                                    </div>
                                </div>
                                <span className="text-sm font-semibold text-white">
                                    {p.label}
                                </span>
                                <div className="flex flex-wrap justify-center gap-1.5">
                                    {p.sizes.map((s) => (
                                        <span
                                            key={s}
                                            className="rounded-full border border-white/8 bg-white/5 px-2 py-0.5 text-[10px] text-white/40"
                                        >
                                            {s}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* Features grid */}
            <section
                id="features"
                className="relative z-10 mx-auto max-w-5xl px-6 pb-20"
            >
                <Reveal className="mb-12 text-center">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300">
                        <Sparkles className="h-3 w-3" /> Features
                    </div>
                    <h2 className="mb-3 text-4xl font-black tracking-tight text-white">
                        Everything you need
                    </h2>
                </Reveal>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                    {[
                        {
                            icon: '🤖',
                            title: 'Local AI Model',
                            accent: '#A855F7',
                            desc: 'Runs on Ollama with Qwen2.5, Llama 3.1, or Mistral. Your data never leaves your server. Falls back to smart templates with zero setup.',
                        },
                        {
                            icon: '🌐',
                            title: 'URL Brand Scraper',
                            accent: '#38BDF8',
                            desc: 'Paste any URL. The backend extracts title, description, OpenGraph image, theme colors, and business type — fully automatic.',
                        },
                        {
                            icon: '🎴',
                            title: 'Interactive 3D Cards',
                            accent: '#22C55E',
                            desc: 'React Three Fiber renders posters as floating 3D planes with glow, shadows, tilt physics, and smooth spring animations.',
                        },
                        {
                            icon: '🎨',
                            title: '5 Design Templates',
                            accent: '#F59E0B',
                            desc: 'Dark, Bold, Minimal, Gradient, Light — each a fully distinct visual direction. AI picks the best fit for your brand tone.',
                        },
                        {
                            icon: '📐',
                            title: 'Smart Layouts',
                            accent: '#F43F5E',
                            desc: 'Post (1080×1080), Story (1080×1920), and Banner formats are all supported with automatic composition adjustments.',
                        },
                        {
                            icon: '📤',
                            title: 'HD Export',
                            accent: '#06B6D4',
                            desc: 'Export PNG or JPG at full 1080px resolution. Copy AI-written captions and hashtag sets with one click.',
                        },
                    ].map((f, i) => (
                        <Reveal key={f.title} delay={i * 0.07} direction="up">
                            <div className="glass-panel flex h-full flex-col gap-3 p-6 transition hover:border-white/14">
                                <div
                                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border text-xl"
                                    style={{
                                        background: `${f.accent}14`,
                                        borderColor: `${f.accent}25`,
                                    }}
                                >
                                    {f.icon}
                                </div>
                                <h3 className="text-base font-bold text-white">
                                    {f.title}
                                </h3>
                                <p className="flex-1 text-sm leading-relaxed text-white/38">
                                    {f.desc}
                                </p>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="relative z-10 mx-auto max-w-4xl px-6 pb-28">
                <Reveal>
                    <div className="relative overflow-hidden rounded-3xl border border-white/8 bg-gradient-to-br from-sky-500/10 via-violet-500/8 to-amber-500/5 p-12 text-center">
                        <div className="absolute top-0 left-1/2 h-px w-80 -translate-x-1/2 bg-gradient-to-r from-transparent via-sky-400/60 to-transparent" />
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300">
                            <Sparkles className="h-3 w-3" /> Start for free — no
                            account needed
                        </div>
                        <h2 className="mb-5 text-4xl leading-tight font-black tracking-tight text-white md:text-5xl">
                            Ready to create your
                            <br />
                            <span className="bg-gradient-to-r from-sky-400 via-violet-400 to-amber-400 bg-clip-text text-transparent">
                                first AI poster?
                            </span>
                        </h2>
                        <p className="mx-auto mb-9 max-w-sm text-base text-white/40">
                            Type a prompt, hit generate, and have a polished
                            poster ready in under 10 seconds.
                        </p>
                        <div className="flex flex-col justify-center gap-3 sm:flex-row">
                            <a
                                href="/generator"
                                className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 to-violet-500 px-8 py-4 text-base font-bold text-black shadow-xl shadow-sky-500/20 transition hover:brightness-110 active:scale-95"
                            >
                                <Sparkles className="h-5 w-5" /> Open Generator
                            </a>
                            <a
                                href="#how-it-works"
                                className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/6 px-8 py-4 text-base font-bold text-white/70 transition hover:bg-white/10"
                            >
                                See how it works{' '}
                                <ChevronRight className="h-4 w-4" />
                            </a>
                        </div>
                    </div>
                </Reveal>
            </section>

            {/* Footer */}
            <footer className="relative z-10 flex flex-col items-center justify-between gap-4 border-t border-white/5 px-8 py-8 md:flex-row">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-violet-600">
                        <Layers className="h-3.5 w-3.5 text-white" />
                    </div>
                    <span className="text-sm font-bold tracking-tight">
                        Postra
                    </span>
                </div>
                <p className="text-sm text-white/20">
                    AI-powered social poster generator · Built with Laravel +
                    React Three Fiber
                </p>
                <div className="flex items-center gap-4 text-sm text-white/25">
                    <a href="/login" className="transition hover:text-white/50">
                        Sign in
                    </a>
                    <a
                        href="/register"
                        className="transition hover:text-white/50"
                    >
                        Register
                    </a>
                    <a
                        href="/generator"
                        className="transition hover:text-white/50"
                    >
                        Generator
                    </a>
                </div>
            </footer>
        </div>
    );
}
