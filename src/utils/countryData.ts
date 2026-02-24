export async function fetchCountryData() {
    try {
        const res = await fetch('https://raw.githubusercontent.com/vasturiano/globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson');
        if (!res.ok) throw new Error("Failed to fetch country boundaries");
        return await res.json();
    } catch (error) {
        console.error("Error loading geo data:", error);
        return null;
    }
}
