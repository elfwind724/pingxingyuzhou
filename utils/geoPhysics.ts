
/**
 * Sprint 6.2: GeoPhysics Engine
 * Implements Haversine Formula and realistic fuel consumption models.
 */

// Earth radius in km
const R = 6371; 

export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return d; // Distance in KM
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

export function calculateBearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const y = Math.sin(toRad(lon2 - lon1)) * Math.cos(toRad(lat2));
    const x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
              Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lon2 - lon1));
    const brng = Math.atan2(y, x);
    return (brng * 180 / Math.PI + 360) % 360; // Degrees 0-360
}

interface TravelCostParams {
    distanceKm: number;
    totalWeightKg: number;
    baseEfficiency: number; // L/100km? No, usually L/km in code for simplicity
    terrainMod: number; // 1.0 = Highway, 2.5 = Offroad
}

export function calculateFuelCost(params: TravelCostParams): number {
    // Core Formula from Whitepaper 4.2
    // F_cost = d * (E_base + W_load * C_weight) * T_mod
    
    const C_weight = 0.0001; // Coefficient per kg
    const baseBurn = params.baseEfficiency + (params.totalWeightKg * C_weight);
    
    return params.distanceKm * baseBurn * params.terrainMod;
}

export function formatDistance(km: number): string {
    if (km < 1) return `${Math.floor(km * 1000)}m`;
    return `${km.toFixed(1)}km`;
}
