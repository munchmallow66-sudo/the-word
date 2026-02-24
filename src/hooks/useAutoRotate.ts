import { useState, useCallback } from 'react';

export function useAutoRotate(initialState = true) {
    const [isAutoRotating, setIsAutoRotating] = useState(initialState);

    const pauseRotation = useCallback(() => setIsAutoRotating(false), []);
    const resumeRotation = useCallback(() => setIsAutoRotating(true), []);
    const toggleRotation = useCallback(() => setIsAutoRotating(prev => !prev), []);

    return { isAutoRotating, pauseRotation, resumeRotation, toggleRotation };
}
