const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';
const NEIGHBORS: Record<string, Record<string, string>> = {
  top: { even: '238967debc01fg45hijk7890lmn', odd: '1435hjk0986debc07fg45lmn2' },
  right: { even: '1435hjk0986debc07fg45lmn2', odd: '238967debc01fg45hijk7890lmn' },
  bottom: { even: '238967debc01fg45hijk7890lmn', odd: '1435hjk0986debc07fg45lmn2' },
  left: { even: '1435hjk0986debc07fg45lmn2', odd: '238967debc01fg45hijk7890lmn' },
};

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface GeoBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export interface DriverProximity {
  driverId: string;
  name: string;
  rating: number;
  vehicle: string;
  lat: number;
  lng: number;
  distanceKm: number;
  etaMinutes: number;
  available: boolean;
}

export function encodeGeoHash(lat: number, lng: number, precision = 7): string {
  const latRange = [-90, 90];
  const lngRange = [-180, 180];
  let hash = '';
  let bit = 0;
  let ch = 0;

  for (let i = 0; i < precision * 5; i++) {
    if (i % 2 === 0) {
      const mid = (lngRange[0] + lngRange[1]) / 2;
      if (lng >= mid) {
        ch |= 1 << (4 - bit);
        lngRange[0] = mid;
      } else {
        lngRange[1] = mid;
      }
    } else {
      const mid = (latRange[0] + latRange[1]) / 2;
      if (lat >= mid) {
        ch |= 1 << (4 - bit);
        latRange[0] = mid;
      } else {
        latRange[1] = mid;
      }
    }
    bit++;
    if (bit === 5) {
      hash += BASE32[ch];
      bit = 0;
      ch = 0;
    }
  }
  return hash;
}

export function decodeGeoHash(hash: string): { lat: number[]; lng: number[] } {
  const latRange = [-90, 90];
  const lngRange = [-180, 180];
  let isLng = true;

  for (const char of hash) {
    const val = BASE32.indexOf(char);
    if (val === -1) continue;
    for (let bit = 4; bit >= 0; bit--) {
      const mask = 1 << bit;
      if (isLng) {
        const mid = (lngRange[0] + lngRange[1]) / 2;
        if (val & mask) lngRange[0] = mid;
        else lngRange[1] = mid;
      } else {
        const mid = (latRange[0] + latRange[1]) / 2;
        if (val & mask) latRange[0] = mid;
        else latRange[1] = mid;
      }
      isLng = !isLng;
    }
  }
  return { lat: latRange, lng: lngRange };
}

export function getNeighbor(hash: string, direction: 'top' | 'bottom' | 'left' | 'right'): string {
  const last = hash[hash.length - 1];
  const parent = hash.slice(0, -1);
  const parity = parent.length % 2 === 0 ? 'even' : 'odd';
  const neighborMap = NEIGHBORS[direction][parity];
  const idx = neighborMap.indexOf(last);
  if (idx === -1) return hash;
  const neighborLast = BASE32[idx];
  if (parent) {
    const parentNeighbor = getNeighbor(parent, direction);
    return parentNeighbor + neighborLast;
  }
  return neighborLast;
}

export function expandRadius(geoHash: string, radiusKm: number): string[] {
  const hashes = [geoHash];
  const rings = Math.ceil(radiusKm / 5);
  for (let ring = 1; ring <= rings; ring++) {
    let current = geoHash;
    for (let i = 0; i < ring; i++) current = getNeighbor(current, 'top');
    for (let i = 0; i < ring; i++) {
      hashes.push(current);
      current = getNeighbor(current, 'right');
    }
    for (let i = 0; i < ring; i++) {
      hashes.push(current);
      current = getNeighbor(current, 'bottom');
    }
    for (let i = 0; i < ring; i++) {
      hashes.push(current);
      current = getNeighbor(current, 'left');
    }
    for (let i = 0; i < ring - 1; i++) {
      hashes.push(current);
      current = getNeighbor(current, 'top');
    }
  }
  return [...new Set(hashes)];
}

export function haversineDistance(p1: GeoPoint, p2: GeoPoint): number {
  const R = 6371;
  const dLat = ((p2.lat - p1.lat) * Math.PI) / 180;
  const dLng = ((p2.lng - p1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((p1.lat * Math.PI) / 180) *
      Math.cos((p2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function findNearbyDrivers(
  userLocation: GeoPoint,
  drivers: {
    id: string;
    name: string;
    rating: number;
    vehicle: string;
    lat: number;
    lng: number;
    available: boolean;
  }[],
  radiusKm = 5,
  minRating = 4.0
): DriverProximity[] {
  const userHash = encodeGeoHash(userLocation.lat, userLocation.lng);
  const expanded = expandRadius(userHash, radiusKm);
  const matched: DriverProximity[] = [];

  for (const d of drivers) {
    if (!d.available) continue;
    if (d.rating < minRating) continue;
    const driverHash = encodeGeoHash(d.lat, d.lng);
    if (expanded.includes(driverHash.slice(0, 7))) {
      const dist = haversineDistance(userLocation, { lat: d.lat, lng: d.lng });
      if (dist <= radiusKm) {
        matched.push({
          driverId: d.id,
          name: d.name,
          rating: d.rating,
          vehicle: d.vehicle,
          lat: d.lat,
          lng: d.lng,
          distanceKm: Math.round(dist * 10) / 10,
          etaMinutes: Math.round((dist / 30) * 60),
          available: true,
        });
      }
    }
  }

  return matched.sort((a, b) => a.distanceKm - b.distanceKm);
}

export function expandSearchRadius(
  currentRadius: number,
  foundDrivers: number,
  minDrivers = 1
): number | null {
  if (foundDrivers >= minDrivers) return null;
  const nextRadii = [5, 10, 15, 25, 50];
  const idx = nextRadii.findIndex((r) => r > currentRadius);
  return idx !== -1 ? nextRadii[idx] : null;
}
