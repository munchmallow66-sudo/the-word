import { useState, useCallback } from 'react';

export function useCountryHover() {
    const [hoveredCountry, setHoveredCountry] = useState<any | null>(null);

    const handleHover = useCallback((countryData: any | null) => {
        setHoveredCountry(countryData);
    }, []);

    return { hoveredCountry, handleHover };
}
