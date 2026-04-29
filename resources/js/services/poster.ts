import type {
    AnalyzeUrlResponse,
    GeneratePosterResponse,
    GenerateRequest,
} from '@/types/poster';

const BASE = '/api';

export async function analyzeUrl(url: string): Promise<AnalyzeUrlResponse> {
    const res = await fetch(`${BASE}/analyze-url`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
        },
        body: JSON.stringify({ url }),
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Request failed' }));
        return {
            success: false,
            data: { url },
            error: err.error ?? 'Request failed',
        };
    }
    return res.json();
}

export async function generatePosters(
    payload: GenerateRequest,
): Promise<GeneratePosterResponse> {
    const res = await fetch(`${BASE}/generate-poster`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
        },
        body: JSON.stringify(payload),
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Request failed' }));
        return {
            success: false,
            posters: [],
            error: err.error ?? 'Request failed',
        };
    }
    return res.json();
}

export async function exportPoster(
    posterId: string,
    format: 'png' | 'jpg',
): Promise<Blob | null> {
    const res = await fetch(`${BASE}/export-poster`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
        },
        body: JSON.stringify({ poster_id: posterId, format }),
    });
    if (!res.ok) return null;
    return res.blob();
}
