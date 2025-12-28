
import { Coordinates, BiomeType } from '../types';

/**
 * Phase 7: Geospatial Threat Mapping
 * Uses Overpass API to determine the "Biome" of the current real-world location.
 */

// Cache results to prevent spamming the public API
const BIOME_CACHE: Record<string, BiomeType> = {};

export const overpassService = {
  async detectBiome(coords: Coordinates): Promise<BiomeType> {
    const key = `${coords.latitude.toFixed(3)},${coords.longitude.toFixed(3)}`;
    if (BIOME_CACHE[key]) return BIOME_CACHE[key];

    // Simple Overpass QL query to check surroundings (500m radius)
    // We prioritize High Threat areas: Hospital > University > Industrial > Bridge > Urban
    const query = `
      [out:json][timeout:10];
      (
        way["amenity"="hospital"](around:500,${coords.latitude},${coords.longitude});
        way["amenity"="university"](around:500,${coords.latitude},${coords.longitude});
        way["landuse"="industrial"](around:500,${coords.latitude},${coords.longitude});
        way["bridge"="yes"](around:200,${coords.latitude},${coords.longitude});
      );
      out tags;
    `;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout

      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: query,
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!response.ok) throw new Error('Overpass API error');

      const data = await response.json();
      
      let biome: BiomeType = 'URBAN'; // Default

      for (const element of data.elements) {
        if (element.tags.amenity === 'hospital') {
          biome = 'HOSPITAL';
          break; // Highest priority
        }
        if (element.tags.amenity === 'university') {
            biome = 'UNIVERSITY';
        }
        if (element.tags.bridge === 'yes') {
            biome = 'BRIDGE';
        }
        if (element.tags.landuse === 'industrial' && biome === 'URBAN') {
            biome = 'INDUSTRIAL';
        }
      }

      BIOME_CACHE[key] = biome;
      return biome;

    } catch (e) {
      console.warn("Overpass lookup failed, defaulting to URBAN", e);
      return 'URBAN';
    }
  }
};