"use client";

import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useRef } from 'react';
import * as THREE from 'three';

interface Props {
    hoveredCountry: any;
}

export default function CameraController({ hoveredCountry }: Props) {
    const controlsRef = useRef<any>(null);
    const { camera } = useThree();
    const defaultDistance = 250;
    const zoomDistance = 170;

    useFrame((_, delta) => {
        if (!controlsRef.current) return;

        if (hoveredCountry?.centroid) {
            controlsRef.current.autoRotate = false;

            // Smoothly zoom toward country centroid direction
            const dir = hoveredCountry.centroid.clone().normalize();
            const targetPos = dir.multiplyScalar(zoomDistance);
            camera.position.lerp(targetPos, delta * 2.0);
        } else {
            controlsRef.current.autoRotate = true;

            // Smoothly zoom back to default distance
            const dir = camera.position.clone().normalize();
            const restPos = dir.multiplyScalar(defaultDistance);
            camera.position.lerp(restPos, delta * 1.5);
        }

        controlsRef.current.update();
    });

    return (
        <OrbitControls
            ref={controlsRef}
            enablePan={false}
            enableZoom={true}
            minDistance={130}
            maxDistance={400}
            autoRotate
            autoRotateSpeed={0.4}
            enableDamping
            dampingFactor={0.05}
        />
    );
}
