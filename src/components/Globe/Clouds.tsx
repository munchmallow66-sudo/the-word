"use client";

import { useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { TextureLoader, Mesh, AdditiveBlending } from 'three';
import { GLOBE_TEXTURES } from '@/lib/textures';

export default function Clouds() {
    const cloudsMap = useLoader(TextureLoader, GLOBE_TEXTURES.clouds);
    const meshRef = useRef<Mesh>(null);

    useFrame((_, delta) => {
        if (meshRef.current) {
            meshRef.current.rotation.y += delta * 0.03;
        }
    });

    return (
        <mesh ref={meshRef}>
            {/* Reduced segments from 64 to 32 — clouds are blurry anyway */}
            <sphereGeometry args={[101, 32, 32]} />
            <meshBasicMaterial
                map={cloudsMap}
                transparent
                opacity={0.25}
                blending={AdditiveBlending}
                depthWrite={false}
            />
        </mesh>
    );
}
