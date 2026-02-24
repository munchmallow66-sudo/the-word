"use client";

import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

// ─── TYPES ───────────────────────────────────────────────
interface CountryFeature {
    type: string;
    properties: {
        ADMIN: string;
        POP_EST: number;
        REGION_UN: string;
        [key: string]: any;
    };
    geometry: {
        type: string;
        coordinates: any[];
    };
}

interface Props {
    hoveredCountry: CountryFeature | null;
    setHoveredCountry: (c: CountryFeature | null) => void;
}

// ─── GEO MATH ─────────────────────────────────────────────
// latitude/longitude → Three.js cartesian on a sphere
function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);
    return new THREE.Vector3(
        -(radius * Math.sin(phi) * Math.cos(theta)),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta)
    );
}

// ─── BUILD LINE GEOMETRIES ───────────────────────────────
// We draw country borders as 3D lines on the sphere surface.
// This is GPU-cheap: lines use no fill, no triangulation, no textures.
function buildCountryLines(
    features: CountryFeature[],
    radius: number
): { lineGeo: THREE.BufferGeometry; centroids: Map<string, THREE.Vector3> } {
    const allPoints: number[] = [];
    const centroids = new Map<string, THREE.Vector3>();

    for (const feature of features) {
        const { type, coordinates } = feature.geometry;
        const name = feature.properties.ADMIN;
        const centroidAccum = new THREE.Vector3();
        let centroidCount = 0;

        const processRing = (ring: number[][]) => {
            for (let i = 0; i < ring.length - 1; i++) {
                const [lng1, lat1] = ring[i];
                const [lng2, lat2] = ring[i + 1];

                // Skip antimeridian-crossing segments (|Δlng| > 90°)
                if (Math.abs(lng2 - lng1) > 90) continue;

                const v1 = latLngToVec3(lat1, lng1, radius);
                const v2 = latLngToVec3(lat2, lng2, radius);

                allPoints.push(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z);

                centroidAccum.add(v1);
                centroidCount++;
            }
        };

        if (type === 'Polygon') {
            coordinates.forEach((ring: number[][]) => processRing(ring));
        } else if (type === 'MultiPolygon') {
            coordinates.forEach((poly: number[][][]) =>
                poly.forEach((ring: number[][]) => processRing(ring))
            );
        }

        if (centroidCount > 0) {
            centroids.set(name, centroidAccum.divideScalar(centroidCount));
        }
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(allPoints, 3)
    );

    return { lineGeo, centroids };
}

// ─── BUILD HOVER HIGHLIGHT POLYGONS ──────────────────────
// For a single hovered country, create filled triangulated geometry.
// Only generated on-demand (1 country at a time = minimal GPU cost).
function buildCountryFill(
    feature: CountryFeature,
    radius: number
): THREE.BufferGeometry {
    const allPositions: number[] = [];

    const processRing = (ring: number[][]) => {
        // Create a fan triangulation from centroid of the ring
        const verts: THREE.Vector3[] = [];
        for (const [lng, lat] of ring) {
            verts.push(latLngToVec3(lat, lng, radius));
        }

        if (verts.length < 3) return;

        // Simple fan triangulation from first vertex
        for (let i = 1; i < verts.length - 1; i++) {
            // Skip triangles that span the antimeridian
            const d1 = verts[0].distanceTo(verts[i]);
            const d2 = verts[i].distanceTo(verts[i + 1]);
            if (d1 > radius * 0.8 || d2 > radius * 0.8) continue;

            allPositions.push(
                verts[0].x, verts[0].y, verts[0].z,
                verts[i].x, verts[i].y, verts[i].z,
                verts[i + 1].x, verts[i + 1].y, verts[i + 1].z
            );
        }
    };

    const { type, coordinates } = feature.geometry;
    if (type === 'Polygon') {
        processRing(coordinates[0]); // outer ring only
    } else if (type === 'MultiPolygon') {
        coordinates.forEach((poly: number[][][]) => processRing(poly[0]));
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(allPositions, 3));
    geo.computeVertexNormals();
    return geo;
}

// ─── COUNTRY LAYER COMPONENT ─────────────────────────────
export default function CountryLayer({ hoveredCountry, setHoveredCountry }: Props) {
    const [features, setFeatures] = useState<CountryFeature[]>([]);
    const [lineGeo, setLineGeo] = useState<THREE.BufferGeometry | null>(null);
    const [centroids, setCentroids] = useState<Map<string, THREE.Vector3>>(new Map());

    const hoverGeoRef = useRef<THREE.BufferGeometry | null>(null);
    const hoverMeshRef = useRef<THREE.Mesh>(null);
    const hoverGlowRef = useRef<number>(0);
    const invisibleSpheresRef = useRef<THREE.Mesh[]>([]);

    const GLOBE_RADIUS = 100.2; // slightly above earth surface

    // ─── FETCH GEOJSON ─────────────────────────────────────
    useEffect(() => {
        fetch('https://raw.githubusercontent.com/vasturiano/globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson')
            .then(r => r.json())
            .then(data => {
                if (data?.features) {
                    const filtered = data.features.filter(
                        (f: CountryFeature) => f.properties.ADMIN !== 'Antarctica'
                    );
                    setFeatures(filtered);
                }
            })
            .catch(console.error);
    }, []);

    // ─── BUILD LINE GEOMETRY (once) ────────────────────────
    useEffect(() => {
        if (features.length === 0) return;

        const { lineGeo: lg, centroids: c } = buildCountryLines(features, GLOBE_RADIUS);
        setLineGeo(lg);
        setCentroids(c);

        return () => {
            lg.dispose();
        };
    }, [features]);

    // ─── HOVER FILL GEOMETRY (only for hovered country) ────
    useEffect(() => {
        if (hoverGeoRef.current) {
            hoverGeoRef.current.dispose();
            hoverGeoRef.current = null;
        }

        if (hoveredCountry) {
            hoverGeoRef.current = buildCountryFill(hoveredCountry, GLOBE_RADIUS + 0.3);
        }
    }, [hoveredCountry]);

    // ─── CLICK-BASED DETECTION ─────────────────────────────
    // Instead of continuous hover raycasting every frame,
    // we detect clicks on the invisible sphere and resolve country via point-in-polygon.
    const invisibleSphereRef = useRef<THREE.Mesh>(null);

    const findCountryAtPoint = useCallback((point: THREE.Vector3): CountryFeature | null => {
        const r = point.length();
        const phi = Math.acos(THREE.MathUtils.clamp(point.y / r, -1, 1));
        const lat = 90 - (phi * 180) / Math.PI;
        const theta = Math.atan2(point.z, -point.x);
        const lng = (theta * 180) / Math.PI - 180;
        const normalizedLng = ((lng + 540) % 360) - 180;

        for (const feature of features) {
            if (pointInFeature(normalizedLng, lat, feature)) {
                return feature;
            }
        }
        return null;
    }, [features]);

    // Handle click on globe
    const handleGlobeClick = useCallback((e: any) => {
        e.stopPropagation();
        if (!e.point) return;

        const country = findCountryAtPoint(e.point);
        if (country) {
            const centroid = centroids.get(country.properties.ADMIN);
            // If same country clicked again, deselect
            if (hoveredCountry?.properties?.ADMIN === country.properties.ADMIN) {
                setHoveredCountry(null);
            } else {
                setHoveredCountry({ ...country, centroid } as any);
            }
        } else {
            // Clicked on ocean — deselect
            setHoveredCountry(null);
        }
    }, [findCountryAtPoint, centroids, hoveredCountry, setHoveredCountry]);

    // Hover cursor — lightweight pointer detection (no country info until click)
    const handlePointerOver = useCallback(() => {
        document.body.style.cursor = 'pointer';
    }, []);

    const handlePointerOut = useCallback(() => {
        document.body.style.cursor = 'default';
    }, []);

    // Animate highlight glow
    useFrame(() => {
        if (hoverMeshRef.current) {
            const target = hoveredCountry ? 0.6 : 0;
            hoverGlowRef.current = THREE.MathUtils.lerp(hoverGlowRef.current, target, 0.12);
            (hoverMeshRef.current.material as THREE.MeshBasicMaterial).opacity = hoverGlowRef.current;
        }
    });

    return (
        <group>
            {/* Invisible sphere for click detection */}
            <mesh
                ref={invisibleSphereRef}
                onClick={handleGlobeClick}
                onPointerOver={handlePointerOver}
                onPointerOut={handlePointerOut}
            >
                <sphereGeometry args={[GLOBE_RADIUS, 32, 32]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>

            {/* Country border lines */}
            {lineGeo && (
                <lineSegments geometry={lineGeo}>
                    <lineBasicMaterial
                        color="#4da6ff"
                        transparent
                        opacity={0.3}
                        depthWrite={false}
                    />
                </lineSegments>
            )}

            {/* Selected country highlight fill */}
            {hoverGeoRef.current && (
                <mesh ref={hoverMeshRef} geometry={hoverGeoRef.current}>
                    <meshBasicMaterial
                        color="#38bdf8"
                        transparent
                        opacity={0}
                        depthWrite={false}
                        blending={THREE.AdditiveBlending}
                        side={THREE.DoubleSide}
                    />
                </mesh>
            )}
        </group>
    );
}

// ─── POINT IN POLYGON (Winding Number) ────────────────────
function pointInFeature(lng: number, lat: number, feature: CountryFeature): boolean {
    const { type, coordinates } = feature.geometry;

    if (type === 'Polygon') {
        return pointInPolygon(lng, lat, coordinates[0]);
    } else if (type === 'MultiPolygon') {
        return coordinates.some((poly: number[][][]) =>
            pointInPolygon(lng, lat, poly[0])
        );
    }
    return false;
}

function pointInPolygon(x: number, y: number, ring: number[][]): boolean {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const xi = ring[i][0], yi = ring[i][1];
        const xj = ring[j][0], yj = ring[j][1];

        if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
            inside = !inside;
        }
    }
    return inside;
}
