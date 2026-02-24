"use client";

import { useLoader } from '@react-three/fiber';
import { TextureLoader, SRGBColorSpace } from 'three';
import { GLOBE_TEXTURES } from '@/lib/textures';

export default function Earth() {
    // Load only 2 textures to minimize GPU memory — day + bump are essential
    const [dayMap, bumpMap] = useLoader(TextureLoader, [
        GLOBE_TEXTURES.day,
        GLOBE_TEXTURES.bump,
    ]);

    // Ensure correct color space for the day texture
    dayMap.colorSpace = SRGBColorSpace;

    return (
        <mesh>
            {/* Reduced segments from 64 to 48 — still looks smooth, saves ~44% vertices */}
            <sphereGeometry args={[100, 48, 48]} />
            <meshStandardMaterial
                map={dayMap}
                bumpMap={bumpMap}
                bumpScale={0.8}
                roughness={0.85}
                metalness={0.05}
            />
        </mesh>
    );
}
