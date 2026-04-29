export interface PosterContent {
    headline: string;
    subtitle: string;
    cta: string;
    caption: string;
    hashtags: string[];
    layout: string;
}

export interface PosterData {
    id: string;
    brand_name: string;
    business_type: string;
    tone: string;
    colors: string[];
    poster: PosterContent;
    background_image?: string;
    logo_url?: string;
    platform: Platform;
    size: PosterSize;
    template: TemplateStyle;
    created_at?: string;
}

export interface BrandInfo {
    title?: string;
    description?: string;
    og_image?: string;
    logo?: string;
    colors?: string[];
    business_type?: string;
    url: string;
}

export type Platform = 'instagram' | 'facebook' | 'linkedin' | 'tiktok';
export type PosterSize = 'post' | 'story' | 'banner';
export type Tone = 'premium' | 'funny' | 'minimal' | 'luxury' | 'viral';
export type TemplateStyle = 'bold' | 'minimal' | 'gradient' | 'dark' | 'light';

export interface GenerateRequest {
    prompt?: string;
    url?: string;
    platform: Platform;
    size: PosterSize;
    tone: Tone;
    count?: number;
}

export interface AnalyzeUrlResponse {
    success: boolean;
    data: BrandInfo;
    error?: string;
}

export interface GeneratePosterResponse {
    success: boolean;
    posters: PosterData[];
    error?: string;
}
