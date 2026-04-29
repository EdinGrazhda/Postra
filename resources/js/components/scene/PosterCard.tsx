import { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { PosterData } from '@/types/poster';
import { PosterTemplate } from '@/components/poster/PosterTemplate';

interface PosterCardProps {
    poster: PosterData;
    index: number;
    total: number;
    isActive: boolean;
    onClick: () => void;
}

export function PosterCard({
    poster,
    index,
    total,
    isActive,
    onClick,
}: PosterCardProps) {
    const groupRef = useRef<THREE.Group>(null!);
    const [hovered, setHovered] = useState(false);
    const [appeared, setAppeared] = useState(false);

    // Spread cards in an arc
    const angle = (index / Math.max(total - 1, 1) - 0.5) * Math.PI * 0.9;
    const radius = Math.max(3.5, total * 0.85);
    const targetX = Math.sin(angle) * radius;
    const targetZ = -Math.cos(angle) * radius * 0.4 + (isActive ? 0.8 : 0);
    const targetY = isActive ? 0.3 : 0;
    const targetRotY = -angle * 0.5;
    const targetScale = isActive ? 1.12 : hovered ? 1.06 : 0.92;

    // Appear animation
    useEffect(() => {
        const timer = setTimeout(() => setAppeared(true), index * 150);
        return () => clearTimeout(timer);
    }, [index]);

    useFrame((_, delta) => {
        if (!groupRef.current) return;
        const g = groupRef.current;
        const speed = 4 * delta;

        g.position.x += (targetX - g.position.x) * speed;
        g.position.y += (targetY - g.position.y) * speed;
        g.position.z += (targetZ - g.position.z) * speed;
        g.rotation.y += (targetRotY - g.rotation.y) * speed;

        const scaleTarget = appeared ? targetScale : 0;
        g.scale.x += (scaleTarget - g.scale.x) * speed;
        g.scale.y += (scaleTarget - g.scale.y) * speed;
        g.scale.z += (scaleTarget - g.scale.z) * speed;

        // Gentle idle float
        const floatY = Math.sin(Date.now() * 0.0008 + index * 1.3) * 0.07;
        g.position.y += floatY * delta * 2;
    });

    const isPortrait = poster.size === 'story';
    const w = isPortrait ? 1.35 : 2.0;
    const h = isPortrait ? 2.4 : 2.0;

    const glowColor = poster.colors?.[1] ?? '#38bdf8';

    return (
        <group
            ref={groupRef}
            scale={0}
            onClick={(e) => {
                e.stopPropagation();
                onClick();
            }}
            onPointerOver={() => {
                setHovered(true);
                document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
                setHovered(false);
                document.body.style.cursor = 'auto';
            }}
        >
            {/* Glow plane behind card */}
            <mesh position={[0, 0, -0.06]}>
                <planeGeometry args={[w + 0.35, h + 0.35]} />
                <meshBasicMaterial
                    color={glowColor}
                    transparent
                    opacity={isActive ? 0.18 : 0.07}
                    depthWrite={false}
                />
            </mesh>

            {/* Card body */}
            <mesh castShadow receiveShadow>
                <boxGeometry args={[w, h, 0.04]} />
                <meshStandardMaterial
                    color="#0f172a"
                    metalness={0.4}
                    roughness={0.3}
                />
            </mesh>

            {/* Poster HTML overlay */}
            {(() => {
                // Scale the template so it exactly fills the Html container.
                // Container px = card world-units × 160.
                // Template base: 1080×1080 (post/banner) or 540×960 (story).
                const containerW = w * 160;
                const containerH = h * 160;
                const baseW = isPortrait ? 540 : 1080;
                const baseH = isPortrait ? 960 : 1080;
                const templateScale = Math.min(
                    containerW / baseW,
                    containerH / baseH,
                );
                return (
                    <Html
                        transform
                        occlude={false}
                        position={[0, 0, 0.025]}
                        style={{
                            width: `${containerW}px`,
                            height: `${containerH}px`,
                            borderRadius: '12px',
                            overflow: 'hidden',
                            pointerEvents: 'none',
                        }}
                    >
                        <PosterTemplate poster={poster} scale={templateScale} />
                    </Html>
                );
            })()}

            {/* Active ring border */}
            {isActive && (
                <mesh position={[0, 0, -0.01]}>
                    <planeGeometry args={[w + 0.06, h + 0.06]} />
                    <meshBasicMaterial
                        color={glowColor}
                        transparent
                        opacity={0.55}
                        depthWrite={false}
                    />
                </mesh>
            )}
        </group>
    );
}
