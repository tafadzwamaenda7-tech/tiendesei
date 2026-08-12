import { Colors, SemanticColors } from '../theme/colors';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface GeoResult {
  lat: number;
  lng: number;
  name: string;
  displayName: string;
}

export interface RouteResult {
  coordinates: GeoPoint[];
  distanceKm: number;
  durationMin: number;
}

export interface PlaceResult {
  id: string;
  coordinate: GeoPoint;
  name: string;
  category: string;
  address?: string;
  tags: Record<string, string>;
}

export interface PoiQuery {
  node: 'amenity' | 'shop' | 'leisure' | 'tourism';
  match: string;
}

export interface PoiCategory extends PoiQuery {
  key: string;
  label: string;
  icon: string;
  iconFamily: 'ionicons' | 'material' | 'material-community';
  color: string;
}

export const HARARE_CENTER: GeoPoint = { lat: -17.8292, lng: 31.0522 };

const UA = 'TiendeseiClient/1.0 (demo client dashboard; contact: demo@tiendesei.app)';

async function getJSON(url: string, params: Record<string, string> = {}): Promise<any | null> {
  const qs = Object.keys(params)
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
    .join('&');
  const sep = url.includes('?') ? '&' : '?';
  try {
    const res = await fetch(`${url}${sep}${qs}`, {
      headers: { 'User-Agent': UA },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function geocodeAddress(query: string): Promise<GeoResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const data = await getJSON('https://nominatim.openstreetmap.org/search', {
    q: trimmed,
    format: 'jsonv2',
    limit: '6',
  });
  if (!data || !Array.isArray(data)) return [];
  return data
    .filter((r: any) => r && typeof r.lat === 'string' && typeof r.lon === 'string')
    .map((r: any) => ({
      lat: parseFloat(r.lat),
      lng: parseFloat(r.lon),
      name: r.name || (r.display_name || '').split(',')[0] || trimmed,
      displayName: r.display_name || trimmed,
    }));
}

export async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  const data = await getJSON('https://nominatim.openstreetmap.org/reverse', {
    lat: String(lat),
    lon: String(lng),
    format: 'jsonv2',
    zoom: '16',
  });
  return data && typeof data.display_name === 'string' ? data.display_name : null;
}

export async function getRoute(start: GeoPoint, end: GeoPoint): Promise<RouteResult | null> {
  const url = `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}`;
  const data = await getJSON(url, { overview: 'full', geometries: 'geojson', steps: 'false' });
  const route = data && data.routes && data.routes[0];
  if (!route || !route.geometry || !Array.isArray(route.geometry.coordinates)) return null;
  return {
    coordinates: (route.geometry.coordinates as number[][]).map((c) => ({
      lat: c[1],
      lng: c[0],
    })),
    distanceKm: Math.round((route.distance / 1000) * 10) / 10,
    durationMin: Math.max(1, Math.round(route.duration / 60)),
  };
}

export async function findPlaces(
  keys: PoiQuery[],
  center: GeoPoint,
  radius = 2000
): Promise<PlaceResult[]> {
  const nodeGroups = keys.map(
    (k) => `node["${k.node}"~"${k.match}"](around:${radius},${center.lat},${center.lng});`
  );
  const wayGroups = keys.map(
    (k) => `way["${k.node}"~"${k.match}"](around:${radius},${center.lat},${center.lng});`
  );
  const q = `[out:json][timeout:12];(${[...nodeGroups, ...wayGroups].join('')});out center 20;`;
  const data = await getJSON('https://overpass-api.de/api/interpreter', { data: q });
  if (!data || !Array.isArray(data.elements)) return [];
  return data.elements
    .filter((e: any) => e && e.tags && (typeof e.lat === 'number' || e.center))
    .map((e: any) => {
      const coordinate: GeoPoint = e.center
        ? { lat: e.center.lat, lng: e.center.lon }
        : { lat: e.lat, lng: e.lon };
      const tags: Record<string, string> = e.tags || {};
      const street = tags['addr:street'];
      return {
        id: `poi_${e.id ?? Math.random().toString(36).slice(2)}`,
        coordinate,
        name: tags.name || 'Unnamed place',
        category: tags.amenity || tags.shop || tags.leisure || tags.tourism || 'place',
        address: street ? [tags['addr:housenumber'], street].filter(Boolean).join(' ') : undefined,
        tags,
      };
    });
}

export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function approxRoute(a: GeoPoint, b: GeoPoint, points = 24): GeoPoint[] {
  const coords: GeoPoint[] = [];
  for (let i = 0; i <= points; i += 1) {
    const t = i / points;
    coords.push({
      lat: a.lat + (b.lat - a.lat) * t,
      lng: a.lng + (b.lng - a.lng) * t,
    });
  }
  return coords;
}

export function offsetPoint(center: GeoPoint, dxKm: number, dyKm: number): GeoPoint {
  return {
    lat: center.lat + dyKm / 111.32,
    lng: center.lng + dxKm / (111.32 * Math.cos((center.lat * Math.PI) / 180)),
  };
}

export const POI_CATEGORIES: PoiCategory[] = [
  {
    key: 'restaurant',
    label: 'Restaurants',
    icon: 'restaurant',
    iconFamily: 'ionicons',
    color: SemanticColors.eat,
    node: 'amenity',
    match: '^(restaurant|fast_food)$',
  },
  {
    key: 'cafe',
    label: 'Cafes',
    icon: 'cafe',
    iconFamily: 'ionicons',
    color: '#B45309',
    node: 'amenity',
    match: '^(cafe)$',
  },
  {
    key: 'supermarket',
    label: 'Shops',
    icon: 'bag-handle',
    iconFamily: 'ionicons',
    color: SemanticColors.shop,
    node: 'shop',
    match: '^(supermarket|mall)$',
  },
  {
    key: 'fuel',
    label: 'Fuel',
    icon: 'gas-station',
    iconFamily: 'material-community',
    color: '#334155',
    node: 'amenity',
    match: '^(fuel|charging_station)$',
  },
  {
    key: 'pharmacy',
    label: 'Pharmacy',
    icon: 'medkit',
    iconFamily: 'ionicons',
    color: Colors.info,
    node: 'amenity',
    match: '^(pharmacy)$',
  },
];

export function getPoiCategory(key: string): PoiCategory {
  return POI_CATEGORIES.find((c) => c.key === key) ?? POI_CATEGORIES[0];
}
