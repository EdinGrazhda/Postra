import { useRef, useCallback } from 'react';
import { toPng, toJpeg } from 'html-to-image';
import type { PosterData } from '@/types/poster';
import { PosterTemplate } from './PosterTemplate';

interface PosterCanvasProps {
    poster: PosterData;
    onExported?: (dataUrl: string, format: 'png' | 'jpg') => void;
}

export function PosterCanvas({ poster, onExported }: PosterCanvasProps) {
    const ref = useRef<HTMLDivElement>(null);

    const exportAs = useCallback(
        async (format: 'png' | 'jpg') => {
            if (!ref.current) return;
            const fn = format === 'png' ? toPng : toJpeg;
            const dataUrl = await fn(ref.current, {
                cacheBust: true,
                quality: 0.96,
            });
            onExported?.(dataUrl, format);

            // Trigger download
            const link = document.createElement('a');
            link.download = `${poster.brand_name.replace(/\s+/g, '-').toLowerCase()}-poster.${format}`;
            link.href = dataUrl;
            link.click();
        },
        [poster.brand_name, onExported],
    );

    return { ref, exportAs };
}

interface ExportableTemplateProps {
    poster: PosterData;
    exportRef: React.RefObject<HTMLDivElement | null>;
}

export function ExportableTemplate({
    poster,
    exportRef,
}: ExportableTemplateProps) {
    return (
        <div ref={exportRef} style={{ display: 'inline-block' }}>
            <PosterTemplate poster={poster} scale={1} forExport />
        </div>
    );
}
