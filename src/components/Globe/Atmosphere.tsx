"use client";

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const vertexShader = `
  varying vec3 vNormal;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform vec3 color;

  varying vec3 vNormal;

  void main() {
    // Fresnel edge glow — clamped to avoid pow(negative) GPU crash
    float fresnelTerm = max(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0);
    float intensity = pow(fresnelTerm, 3.0) * 1.5;
    gl_FragColor = vec4(color, intensity);
  }
`;

export default function Atmosphere() {
  const uniforms = useMemo(() => ({
    color: { value: new THREE.Color('#4da6ff') },
  }), []);

  return (
    <mesh>
      {/* Reduced segments from 64 to 32 — atmosphere doesn't need high detail */}
      <sphereGeometry args={[108, 32, 32]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.BackSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
