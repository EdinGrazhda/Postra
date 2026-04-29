import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import {
    OrbitControls,
    ContactShadows,
    Environment,
    Stars,
} from '@react-three/drei';
import { PosterCard } from './PosterCard';
import { ParticleField } from './ParticleField';
import type { PosterData } from '@/types/poster';

interface PosterSceneProps {
    posters: PosterData[];
    activePosterIndex: number;
    onSelectPoster: (index: number) => void;
    /** Show the demo carousel (landing) */
    demo?: boolean;
}

export function PosterScene({
    posters,
    activePosterIndex,
    onSelectPoster,
    demo = false,
}: PosterSceneProps) {
    const displayPosters = demo ? DEMO_POSTERS : posters;

    return (
        <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0, 0, 8], fov: 55 }}
            style={{ background: 'transparent' }}
            gl={{ antialias: true, alpha: true }}
        >
            <Suspense fallback={null}>
                {/* Lighting */}
                <ambientLight intensity={0.4} />
                <directionalLight
                    position={[5, 8, 5]}
                    intensity={1.2}
                    castShadow
                />
                <pointLight
                    position={[-6, 4, 3]}
                    color="#38bdf8"
                    intensity={1.8}
                    distance={20}
                />
                <pointLight
                    position={[6, -3, 2]}
                    color="#a855f7"
                    intensity={1.2}
                    distance={18}
                />

                <Environment preset="night" />

                {/* Particles */}
                <ParticleField count={150} />
                <Stars
                    radius={60}
                    depth={30}
                    count={400}
                    factor={2}
                    saturation={0}
                    fade
                    speed={0.6}
                />

                {/* Ground shadow */}
                <ContactShadows
                    position={[0, -2.8, 0]}
                    opacity={0.35}
                    scale={20}
                    blur={2}
                    far={4}
                />

                {/* Poster cards */}
                {displayPosters.map((poster, i) => (
                    <PosterCard
                        key={poster.id}
                        poster={poster}
                        index={i}
                        total={displayPosters.length}
                        isActive={i === activePosterIndex}
                        onClick={() => onSelectPoster(i)}
                    />
                ))}

                {/* Camera controls */}
                <OrbitControls
                    enableZoom={false}
                    enablePan={false}
                    minPolarAngle={Math.PI / 3}
                    maxPolarAngle={Math.PI / 1.8}
                    autoRotate={demo}
                    autoRotateSpeed={0.5}
                    dampingFactor={0.07}
                    enableDamping
                />
            </Suspense>
        </Canvas>
    );
}

// Demo posters for landing page carousel
const DEMO_POSTERS: PosterData[] = [
    {
        id: 'demo-1',
        brand_name: 'OceanFresh',
        business_type: 'Seafood Restaurant',
        tone: 'premium',
        colors: ['#0F172A', '#38BDF8', '#FACC15'],
        platform: 'instagram',
        size: 'post',
        template: 'dark',
        poster: {
            headline: 'Fresh Taste From The Sea',
            subtitle: 'Signature seafood dishes made fresh daily.',
            cta: 'Order Now',
            caption: 'A perfect seafood experience.',
            hashtags: ['#seafood', '#fresh', '#restaurant'],
            layout: 'premium food poster',
        },
    },
    {
        id: 'demo-2',
        brand_name: 'CutAbove',
        business_type: 'Barber Shop',
        tone: 'luxury',
        colors: ['#18181B', '#F59E0B', '#FFFFFF'],
        platform: 'instagram',
        size: 'post',
        template: 'bold',
        poster: {
            headline: 'Sharp Looks, Sharper Style',
            subtitle: 'Premium grooming for the modern man.',
            cta: 'Book Now',
            caption: 'Walk in. Walk out legendary.',
            hashtags: ['#barbershop', '#grooming', '#luxury'],
            layout: 'bold dark poster with gold accents',
        },
    },
    {
        id: 'demo-3',
        brand_name: 'BrewLab',
        business_type: 'Coffee Shop',
        tone: 'minimal',
        colors: ['#F5F0E8', '#6B4F3A', '#2D2D2D'],
        platform: 'instagram',
        size: 'story',
        template: 'minimal',
        poster: {
            headline: 'Every Sip Tells a Story',
            subtitle: 'Single-origin beans, expert craft.',
            cta: 'Visit Us',
            caption: 'Start your morning right.',
            hashtags: ['#coffee', '#specialty', '#brewlab'],
            layout: 'clean minimal coffee poster',
        },
    },
    {
        id: 'demo-4',
        brand_name: 'FitCore',
        business_type: 'Gym & Fitness',
        tone: 'viral',
        colors: ['#0A0A0A', '#22C55E', '#FFFFFF'],
        platform: 'instagram',
        size: 'post',
        template: 'gradient',
        poster: {
            headline: 'Unleash Your Potential',
            subtitle: 'State-of-the-art equipment. Expert coaches.',
            cta: 'Join Free Today',
            caption: 'Your transformation starts now.',
            hashtags: ['#gym', '#fitness', '#workout'],
            layout: 'energetic fitness poster with bold type',
        },
    },
];
