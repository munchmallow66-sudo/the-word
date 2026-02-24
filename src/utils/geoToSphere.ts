import { Vector3 } from 'three';

export function polarToCartesian(lat: number, lng: number, radius = 1): Vector3 {
    // Map standard GEO coordinates to Three.js sphere mapping coordinates
    // Three.js texture mapping has Greenwich at +Z axis, so we add 90 degrees to mapping
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 90) * (Math.PI / 180);

    return new Vector3(
        -(radius * Math.sin(phi) * Math.cos(theta)),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta)
    );
}
