"use client";

import { Canvas } from '@react-three/fiber';
import { Suspense, useState, useCallback } from 'react';
import Earth from './Earth';
import Atmosphere from './Atmosphere';
import Clouds from './Clouds';
import CountryLayer from './CountryLayer';
import CameraController from './CameraController';
import CountryCard from '../UI/CountryCard';

export default function GlobeScene() {
    const [hoveredCountry, setHoveredCountry] = useState<any | null>(null);

    const handleSetHovered = useCallback((c: any | null) => {
        setHoveredCountry(c);
    }, []);

    return (
        <>
            <Canvas
                camera={{ position: [0, 0, 250], fov: 45 }}
                gl={{
                    antialias: true,
                    alpha: false,
                    powerPreference: "high-performance",
                    // Limit pixel ratio to avoid GPU overload
                    // failIfMajorPerformanceCaveat prevents crash on weak GPUs
                    failIfMajorPerformanceCaveat: false,
                }}
                dpr={[1, 1.5]}
                // Keep frameloop always running for smooth animations
                frameloop="always"
            >
                <color attach="background" args={['#050510']} />

                {/* Simple 2-light setup — no HDRI environment needed */}
                <ambientLight intensity={0.15} />
                <directionalLight position={[200, 50, 200]} intensity={2.0} color="#ffffff" />
                <directionalLight position={[-150, -30, -150]} intensity={0.4} color="#38bdf8" />

                <Suspense fallback={null}>
                    <Earth />
                    <Atmosphere />
                    <Clouds />
                    <CountryLayer
                        hoveredCountry={hoveredCountry}
                        setHoveredCountry={handleSetHovered}
                    />
                </Suspense>

                <CameraController hoveredCountry={hoveredCountry} />

                {/* NO EffectComposer / Bloom / Vignette — they allocate extra framebuffers
            which cause Context Lost on GPUs with limited VRAM.
            The cinematic look is achieved through shaders + lighting instead. */}
            </Canvas>

            <CountryCard country={hoveredCountry} />

            {/* CSS vignette overlay — zero GPU cost replacement */}
            <div
                className="fixed inset-0 pointer-events-none z-40"
                style={{
                    background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.7) 100%)',
                }}
            />
        </>
    );
}
