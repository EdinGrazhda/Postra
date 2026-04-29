import type { PosterData } from '@/types/poster';

interface PosterTemplateProps {
    poster: PosterData;
    /** Scale factor 0-1, for 3D embedding vs full render */
    scale?: number;
    forExport?: boolean;
}

function hexToRgba(hex: string, alpha: number) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
}

export function PosterTemplate({
    poster,
    scale = 1,
    forExport = false,
}: PosterTemplateProps) {
    const { colors, poster: content, brand_name, template, size } = poster;
    const primary = colors[0] ?? '#0F172A';
    const accent = colors[1] ?? '#38BDF8';
    const highlight = colors[2] ?? '#FACC15';

    const isPortrait = size === 'story';
    const baseW = isPortrait ? 540 : 1080;
    const baseH = isPortrait ? 960 : 1080;
    const fs = forExport ? 1 : scale;

    const gradients: Record<string, string> = {
        dark: `linear-gradient(145deg, ${primary} 0%, #000 100%)`,
        bold: `linear-gradient(135deg, ${primary} 0%, #1a0a00 100%)`,
        minimal: `linear-gradient(180deg, #fafafa 0%, #f0ede8 100%)`,
        gradient: `linear-gradient(135deg, ${primary} 0%, ${accent}33 100%)`,
        light: `linear-gradient(145deg, #ffffff 0%, #e8f0fe 100%)`,
    };

    const bg =
        template === 'minimal' || template === 'light'
            ? gradients[template]
            : (gradients[template ?? 'dark'] ?? gradients.dark);

    const textPrimary =
        template === 'minimal' || template === 'light' ? '#1a1a2e' : '#FFFFFF';
    const textSub =
        template === 'minimal' || template === 'light'
            ? '#4a4a6a'
            : 'rgba(255,255,255,0.75)';

    const w = baseW * fs;
    const h = baseH * fs;

    return (
        <div
            style={{
                width: `${w}px`,
                height: `${h}px`,
                background: bg,
                position: 'relative',
                overflow: 'hidden',
                fontFamily: "'Inter', 'Segoe UI', sans-serif",
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                padding: `${32 * fs}px`,
                boxSizing: 'border-box',
            }}
        >
            {/* Decorative circle blobs */}
            <div
                style={{
                    position: 'absolute',
                    top: `${-60 * fs}px`,
                    right: `${-40 * fs}px`,
                    width: `${320 * fs}px`,
                    height: `${320 * fs}px`,
                    borderRadius: '50%',
                    background: hexToRgba(accent, 0.18),
                    filter: `blur(${60 * fs}px)`,
                    pointerEvents: 'none',
                }}
            />
            <div
                style={{
                    position: 'absolute',
                    bottom: `${-80 * fs}px`,
                    left: `${-60 * fs}px`,
                    width: `${280 * fs}px`,
                    height: `${280 * fs}px`,
                    borderRadius: '50%',
                    background: hexToRgba(highlight, 0.14),
                    filter: `blur(${50 * fs}px)`,
                    pointerEvents: 'none',
                }}
            />

            {/* Top bar with brand name */}
            <div
                style={{
                    position: 'absolute',
                    top: `${24 * fs}px`,
                    left: `${32 * fs}px`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: `${10 * fs}px`,
                }}
            >
                <div
                    style={{
                        width: `${36 * fs}px`,
                        height: `${36 * fs}px`,
                        borderRadius: '50%',
                        background: `linear-gradient(135deg, ${accent}, ${highlight})`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: `${14 * fs}px`,
                        fontWeight: 700,
                        color: '#000',
                    }}
                >
                    {brand_name.charAt(0).toUpperCase()}
                </div>
                <span
                    style={{
                        color: textSub,
                        fontSize: `${13 * fs}px`,
                        fontWeight: 500,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                    }}
                >
                    {brand_name}
                </span>
            </div>

            {/* Accent line */}
            <div
                style={{
                    width: `${48 * fs}px`,
                    height: `${4 * fs}px`,
                    background: `linear-gradient(90deg, ${accent}, ${highlight})`,
                    borderRadius: `${2 * fs}px`,
                    marginBottom: `${16 * fs}px`,
                }}
            />

            {/* Headline */}
            <h1
                style={{
                    margin: 0,
                    fontSize: `${(isPortrait ? 42 : 52) * fs}px`,
                    fontWeight: 800,
                    lineHeight: 1.1,
                    color: textPrimary,
                    letterSpacing: '-0.02em',
                    marginBottom: `${14 * fs}px`,
                    textShadow:
                        template !== 'minimal' && template !== 'light'
                            ? `0 2px 24px ${hexToRgba(accent, 0.4)}`
                            : 'none',
                }}
            >
                {content.headline}
            </h1>

            {/* Subtitle */}
            <p
                style={{
                    margin: 0,
                    fontSize: `${16 * fs}px`,
                    color: textSub,
                    lineHeight: 1.5,
                    marginBottom: `${28 * fs}px`,
                    maxWidth: `${480 * fs}px`,
                }}
            >
                {content.subtitle}
            </p>

            {/* CTA button */}
            <div
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: `${8 * fs}px`,
                    background: `linear-gradient(135deg, ${accent}, ${highlight})`,
                    color: '#000',
                    fontWeight: 700,
                    fontSize: `${14 * fs}px`,
                    padding: `${10 * fs}px ${24 * fs}px`,
                    borderRadius: `${50 * fs}px`,
                    width: 'fit-content',
                    letterSpacing: '0.04em',
                }}
            >
                {content.cta}
                <span style={{ fontSize: `${16 * fs}px` }}>→</span>
            </div>

            {/* Hashtags */}
            <div
                style={{
                    position: 'absolute',
                    bottom: `${24 * fs}px`,
                    right: `${32 * fs}px`,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: `${6 * fs}px`,
                    justifyContent: 'flex-end',
                    maxWidth: `${220 * fs}px`,
                }}
            >
                {content.hashtags.slice(0, 3).map((tag) => (
                    <span
                        key={tag}
                        style={{
                            fontSize: `${11 * fs}px`,
                            color: hexToRgba(accent, 0.9),
                            fontWeight: 500,
                        }}
                    >
                        {tag}
                    </span>
                ))}
            </div>
        </div>
    );
}
