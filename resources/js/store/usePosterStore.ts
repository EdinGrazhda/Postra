import { create } from 'zustand';
import type { PosterData, Platform, PosterSize, Tone } from '@/types/poster';

interface PosterStore {
    // Generation inputs
    prompt: string;
    url: string;
    platform: Platform;
    size: PosterSize;
    tone: Tone;

    // Generated posters
    posters: PosterData[];
    selectedPoster: PosterData | null;
    activePosterIndex: number;

    // UI state
    isGenerating: boolean;
    isAnalyzingUrl: boolean;
    isExportModalOpen: boolean;
    error: string | null;

    // Actions
    setPrompt: (prompt: string) => void;
    setUrl: (url: string) => void;
    setPlatform: (platform: Platform) => void;
    setSize: (size: PosterSize) => void;
    setTone: (tone: Tone) => void;
    setPosters: (posters: PosterData[]) => void;
    setSelectedPoster: (poster: PosterData | null) => void;
    setActivePosterIndex: (index: number) => void;
    setIsGenerating: (val: boolean) => void;
    setIsAnalyzingUrl: (val: boolean) => void;
    setIsExportModalOpen: (val: boolean) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

const initialState = {
    prompt: '',
    url: '',
    platform: 'instagram' as Platform,
    size: 'post' as PosterSize,
    tone: 'premium' as Tone,
    posters: [],
    selectedPoster: null,
    activePosterIndex: 0,
    isGenerating: false,
    isAnalyzingUrl: false,
    isExportModalOpen: false,
    error: null,
};

export const usePosterStore = create<PosterStore>((set) => ({
    ...initialState,

    setPrompt: (prompt) => set({ prompt }),
    setUrl: (url) => set({ url }),
    setPlatform: (platform) => set({ platform }),
    setSize: (size) => set({ size }),
    setTone: (tone) => set({ tone }),
    setPosters: (posters) =>
        set({
            posters,
            activePosterIndex: 0,
            selectedPoster: posters[0] ?? null,
        }),
    setSelectedPoster: (selectedPoster) => set({ selectedPoster }),
    setActivePosterIndex: (activePosterIndex) => set({ activePosterIndex }),
    setIsGenerating: (isGenerating) => set({ isGenerating }),
    setIsAnalyzingUrl: (isAnalyzingUrl) => set({ isAnalyzingUrl }),
    setIsExportModalOpen: (isExportModalOpen) => set({ isExportModalOpen }),
    setError: (error) => set({ error }),
    reset: () => set(initialState),
}));
