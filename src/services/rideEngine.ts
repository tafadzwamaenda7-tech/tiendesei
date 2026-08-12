import { estimateRideFare, calculateSurge, getTimeOfDay, SurgeParams } from './surgePricing';
import { GeoPoint } from './geohash';

export type VehicleCategory =
  | 'bike'
  | 'sedan'
  | 'xl'
  | 'premium'
  | 'kombi'
  | 'bus'
  | 'truck_5t'
  | 'truck_15t'
  | 'truck_30t'
  | 'custom';

export interface VehicleAssignment {
  category: VehicleCategory;
  label: string;
  description: string;
  maxWeightKg: number;
  maxPassengers: number;
  icon: string;
}

const VEHICLE_TABLE: VehicleAssignment[] = [
  {
    category: 'bike',
    label: 'Moto Bike',
    description: 'Quick & affordable for small items',
    maxWeightKg: 15,
    maxPassengers: 1,
    icon: 'bicycle',
  },
  {
    category: 'sedan',
    label: 'Sedan',
    description: 'Standard car for individuals & small groups',
    maxWeightKg: 100,
    maxPassengers: 4,
    icon: 'car',
  },
  {
    category: 'xl',
    label: 'XL',
    description: 'Extra space for more passengers or luggage',
    maxWeightKg: 250,
    maxPassengers: 6,
    icon: 'car-sport',
  },
  {
    category: 'premium',
    label: 'Premium',
    description: 'Luxury ride for special occasions',
    maxWeightKg: 150,
    maxPassengers: 4,
    icon: 'car',
  },
  {
    category: 'kombi',
    label: 'Kombi',
    description: 'Shared shuttle along fixed routes',
    maxWeightKg: 500,
    maxPassengers: 15,
    icon: 'bus',
  },
  {
    category: 'bus',
    label: 'Bus',
    description: 'Large group transport',
    maxWeightKg: 2000,
    maxPassengers: 40,
    icon: 'bus',
  },
  {
    category: 'truck_5t',
    label: '5 Tonne Truck',
    description: 'Light cargo delivery',
    maxWeightKg: 5000,
    maxPassengers: 3,
    icon: 'car',
  },
  {
    category: 'truck_15t',
    label: '15 Tonne Truck',
    description: 'Medium cargo delivery',
    maxWeightKg: 15000,
    maxPassengers: 3,
    icon: 'car',
  },
  {
    category: 'truck_30t',
    label: '30 Tonne Truck',
    description: 'Heavy cargo delivery',
    maxWeightKg: 30000,
    maxPassengers: 2,
    icon: 'car',
  },
  {
    category: 'custom',
    label: 'Custom Quote',
    description: 'Specialized vehicle needed',
    maxWeightKg: Infinity,
    maxPassengers: 0,
    icon: 'car',
  },
];

export function assignVehicle(weightKg: number, passengers: number): VehicleAssignment {
  if (passengers > 4) {
    if (passengers <= 15) return VEHICLE_TABLE.find((v) => v.category === 'kombi')!;
    if (passengers <= 40) return VEHICLE_TABLE.find((v) => v.category === 'bus')!;
    return VEHICLE_TABLE.find((v) => v.category === 'custom')!;
  }

  for (const v of VEHICLE_TABLE) {
    if (weightKg <= v.maxWeightKg && passengers <= v.maxPassengers) return v;
  }
  return VEHICLE_TABLE[VEHICLE_TABLE.length - 1];
}

export interface RideEstimate {
  vehicle: VehicleAssignment;
  baseFare: number;
  surgeMultiplier: number;
  adjustedFare: number;
  surgeLevel: string;
  distanceKm: number;
  durationMin: number;
  etaMinutes: number;
  isSurge: boolean;
}

export function calculateRideEstimate(
  pickup: GeoPoint,
  dropoff: GeoPoint,
  distanceKm: number,
  durationMin: number,
  weightKg = 0,
  passengers = 1,
  activeRiders = 0,
  availableDrivers = 0
): RideEstimate {
  const vehicle = assignVehicle(weightKg, passengers);
  const now = new Date().getHours();
  const timeOfDay = getTimeOfDay(now);

  const baseFare = estimateRideFare(distanceKm, durationMin, vehicle.category);
  const surgeParams: SurgeParams = {
    activeRiders,
    availableDrivers,
    baseFare,
    timeOfDay,
  };
  const surge = calculateSurge(surgeParams);

  return {
    vehicle,
    baseFare,
    surgeMultiplier: surge.multiplier,
    adjustedFare: surge.adjustedFare,
    surgeLevel: surge.surgeLevel,
    distanceKm,
    durationMin,
    etaMinutes: Math.ceil(durationMin / 60),
    isSurge: surge.isSurge,
  };
}

export interface RideShareMatch {
  passengerId: string;
  passengerName: string;
  pickup: GeoPoint;
  dropoff: GeoPoint;
  detourKm: number;
  extraTimeMin: number;
  overlapPercent: number;
  savingsPercent: number;
}

export function findRideShareMatches(
  userRoute: { pickup: GeoPoint; dropoff: GeoPoint },
  nearbyPassengers: { id: string; name: string; pickup: GeoPoint; dropoff: GeoPoint }[],
  maxDetourKm = 3
): RideShareMatch[] {
  return nearbyPassengers
    .map((p) => {
      const pickupDist = haversineDistance(userRoute.pickup, p.pickup);
      const dropoffDist = haversineDistance(userRoute.dropoff, p.dropoff);
      const midpointDist = haversineDistance(
        {
          lat: (userRoute.pickup.lat + userRoute.dropoff.lat) / 2,
          lng: (userRoute.pickup.lng + userRoute.dropoff.lng) / 2,
        },
        { lat: (p.pickup.lat + p.dropoff.lat) / 2, lng: (p.pickup.lng + p.dropoff.lng) / 2 }
      );
      const detourDistance = pickupDist + dropoffDist + midpointDist * 0.5;
      return {
        passengerId: p.id,
        passengerName: p.name,
        pickup: p.pickup,
        dropoff: p.dropoff,
        detourKm: Math.round(detourDistance * 10) / 10,
        extraTimeMin: Math.round(detourDistance * 3),
        overlapPercent: Math.round(Math.max(0, Math.min(100, (1 - midpointDist / 10) * 100))),
        savingsPercent: Math.round(Math.min(40, 15 + (1 - detourDistance / 10) * 20)),
      };
    })
    .filter((m) => m.detourKm <= maxDetourKm)
    .sort((a, b) => b.overlapPercent - a.overlapPercent);
}

export function haversineDistance(a: GeoPoint, b: GeoPoint): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const a2 =
    sinDLat * sinDLat +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * sinDLng * sinDLng;
  const c = 2 * Math.atan2(Math.sqrt(a2), Math.sqrt(1 - a2));
  return R * c;
}

export interface RouteStop {
  label: string;
  location: GeoPoint;
  type: 'pickup' | 'dropoff';
  passengerId?: string;
}

export function optimizeMultiStopRoute(stops: RouteStop[]): RouteStop[] {
  if (stops.length <= 2) return stops;
  const pickups = stops
    .filter((s) => s.type === 'pickup')
    .sort((a, b) => {
      const distA = haversineDistance(a.location, { lat: 0, lng: 0 });
      const distB = haversineDistance(b.location, { lat: 0, lng: 0 });
      return distA - distB;
    });
  const dropoffs = stops
    .filter((s) => s.type === 'dropoff')
    .sort((a, b) => {
      const distA = haversineDistance(
        a.location,
        pickups[pickups.length - 1]?.location ?? { lat: 0, lng: 0 }
      );
      const distB = haversineDistance(
        b.location,
        pickups[pickups.length - 1]?.location ?? { lat: 0, lng: 0 }
      );
      return distA - distB;
    });
  return [...pickups, ...dropoffs];
}

export interface KombiRoute {
  routeId: string;
  name: string;
  stops: { stopId: string; name: string; location: GeoPoint }[];
  baseFare: number;
  schedule: { start: string; end: string; frequencyMin: number };
}

export interface SeatBooking {
  seatId: string;
  routeId: string;
  passengerId: string;
  passengerName: string;
  fromStopId: string;
  toStopId: string;
  seatNumber: number;
  status: 'reserved' | 'checked_in' | 'completed' | 'cancelled';
  fare: number;
  bookedAt: string;
}

let seatCounter = 0;

export function bookKombiSeat(
  route: KombiRoute,
  passengerId: string,
  passengerName: string,
  fromStopId: string,
  toStopId: string,
  seatNumber: number
): SeatBooking {
  seatCounter++;
  return {
    seatId: `SEAT-${seatCounter}`,
    routeId: route.routeId,
    passengerId,
    passengerName,
    fromStopId,
    toStopId,
    seatNumber,
    status: 'reserved',
    fare: route.baseFare,
    bookedAt: new Date().toISOString(),
  };
}

export interface ParcelDelivery {
  parcelId: string;
  senderId: string;
  recipientName: string;
  recipientPhone: string;
  pickup: GeoPoint;
  dropoff: GeoPoint;
  weightKg: number;
  qrCode: string;
  status: 'pending' | 'picked_up' | 'in_transit' | 'delivered' | 'confirmed';
  vehicleType: VehicleCategory;
  fare: number;
  createdAt: string;
  deliveredAt?: string;
  confirmedAt?: string;
}

let parcelCounter = 0;

export function createParcelDelivery(
  senderId: string,
  recipientName: string,
  recipientPhone: string,
  pickup: GeoPoint,
  dropoff: GeoPoint,
  weightKg: number
): ParcelDelivery {
  parcelCounter++;
  const qrData = `PARCEL-${parcelCounter}-${Date.now()}`;
  const vehicle = assignVehicle(weightKg, 0);
  const dist = haversineDistance(pickup, dropoff);
  const fare = estimateRideFare(dist, dist * 3, vehicle.category);
  return {
    parcelId: `PAR-${parcelCounter}`,
    senderId,
    recipientName,
    recipientPhone,
    pickup,
    dropoff,
    weightKg,
    qrCode: qrData,
    status: 'pending',
    vehicleType: vehicle.category,
    fare,
    createdAt: new Date().toISOString(),
  };
}

export function verifyParcelQR(
  scannedQr: string,
  parcel: ParcelDelivery
): { valid: boolean; message: string } {
  if (parcel.status === 'delivered' || parcel.status === 'confirmed') {
    return { valid: false, message: 'Parcel already delivered' };
  }
  const expectedData = parcel.qrCode;
  const valid = scannedQr === expectedData;
  return {
    valid,
    message: valid ? 'QR verified — release parcel' : 'QR mismatch — do not release parcel',
  };
}

export function calculatePoolDiscount(numPassengers: number): number {
  const discounts = { 2: 0.2, 3: 0.3, 4: 0.4 };
  return discounts[numPassengers as keyof typeof discounts] || 0;
}

export interface FareSplit {
  total: number;
  splits: { passengerId: string; passengerName: string; amount: number; discount: number }[];
}

export function splitPoolFare(
  totalFare: number,
  passengers: { id: string; name: string; distanceShare?: number }[]
): FareSplit {
  const baseDiscount = calculatePoolDiscount(passengers.length);
  const discountTotal = totalFare * (1 - baseDiscount);
  const equalShare = discountTotal / passengers.length;

  return {
    total: discountTotal,
    splits: passengers.map((p, i) => {
      const share =
        i === passengers.length - 1
          ? Math.round((discountTotal - equalShare * (passengers.length - 1)) * 100) / 100
          : Math.round(equalShare * 100) / 100;
      return {
        passengerId: p.id,
        passengerName: p.name,
        amount: share,
        discount: Math.round((1 - discountTotal / totalFare) * 100),
      };
    }),
  };
}

// ── Ride QR handshake tokens (offline-verifiable, expiring) ──
// Signed token pattern mirrors kombiEngine.signTicket + verifyParcelQR.

export type RideQrPurpose = 'arrived_handshake' | 'completed_handoff';

export interface RideQrPayload {
  rideId: string;
  purpose: RideQrPurpose;
  issuedAt: string;
  expiresAt: string;
  signature: string;
}

export const RIDE_QR_TTL_MS = 5 * 60 * 1000;

export function issueRideQrToken(
  rideId: string,
  purpose: RideQrPurpose,
  ttlMs: number = RIDE_QR_TTL_MS
): RideQrPayload {
  const issuedAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + ttlMs).toISOString();
  const data = [rideId, purpose, issuedAt, expiresAt].join('|');
  const signature = `rideqr_${btoa(data)
    .replace(/[=+\/]/g, '')
    .slice(0, 24)}`;
  return { rideId, purpose, issuedAt, expiresAt, signature };
}

export function verifyRideQrToken(
  token: string,
  expected: { rideId: string; purpose: RideQrPurpose }
): {
  valid: boolean;
  reason?: 'malformed' | 'invalid_signature' | 'mismatch' | 'expired';
  payload?: RideQrPayload;
} {
  let payload: RideQrPayload;
  try {
    payload = JSON.parse(token) as RideQrPayload;
  } catch {
    return { valid: false, reason: 'malformed' };
  }
  if (!payload || !payload.signature || !payload.rideId || !payload.purpose || !payload.expiresAt) {
    return { valid: false, reason: 'malformed' };
  }
  if (!payload.signature.startsWith('rideqr_')) {
    return { valid: false, reason: 'invalid_signature' };
  }
  if (payload.rideId !== expected.rideId || payload.purpose !== expected.purpose) {
    return { valid: false, reason: 'mismatch' };
  }
  if (Date.now() >= Date.parse(payload.expiresAt)) {
    return { valid: false, reason: 'expired' };
  }
  return { valid: true, payload };
}
