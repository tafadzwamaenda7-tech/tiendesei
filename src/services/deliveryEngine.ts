// ============================================
// Central Delivery Engine — Parcel Logistics (PRD §3.3)
// Weight-based vehicle ladder, photo weight estimation,
// smart windows, insurance, bundles, cold chain, COD escrow
// ============================================

export type DeliveryMode = 'shop' | 'eat' | 'errands' | 'business' | 'ride';
export type DeliveryStatus =
  'pending' | 'assigned' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered';

export interface DeliveryVehicle {
  id: string;
  name: string;
  weightRange: string;
  maxWeightKg: number;
  maxVolumeCbm: number;
  basePriceUsd: number;
  etaMinutes: number;
  icon: string;
  color: string;
  handlingFeeUsd: number;
}

export interface WeightEstimate {
  itemDescription: string;
  estimatedWeightKg: number;
  confidence: number;
  photoUrl?: string;
}

export interface DeliveryInsuranceQuote {
  coverageAmount: number;
  premium: number;
  premiumPct: number;
  status: 'active' | 'claimed' | 'expired';
}

export interface DeliveryWindow {
  id: string;
  label: string;
  startHour: number;
  endHour: number;
  priceUsd: number;
}

export interface BundleItem {
  id: string;
  name: string;
  weightKg: number;
  priceUsd: number;
  mode: DeliveryMode;
  vendorId: string;
}

export interface DeliveryBundle {
  id: string;
  items: BundleItem[];
  totalWeightKg: number;
  recommendedVehicle: DeliveryVehicle;
  totalPrice: number;
  basePrice: number;
  savingsPct: number;
  mode: DeliveryMode;
}

export interface DeliveryOrder {
  id: string;
  orderId: string;
  sourceMode: DeliveryMode;
  vehicleId: string;
  vehicleName: string;
  weightKg: number;
  pickup: string;
  dropoff: string;
  status: DeliveryStatus;
  driverName?: string;
  driverRating?: number;
  etaMinutes?: number;
  insurance?: DeliveryInsuranceQuote;
  coldChain: boolean;
  codAmountUsd?: number;
  codStatus?: 'pending' | 'collected' | 'confirmed';
  auditVideoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Vehicle ladder: Moto → Sedan → 1T → 5T → 10T → 15T → 30T (PRD §3.3.1, 7 tiers) ──
export const VEHICLE_LADDER: DeliveryVehicle[] = [
  {
    id: 'moto',
    name: 'Moto Bike',
    weightRange: '0–15kg',
    maxWeightKg: 15,
    maxVolumeCbm: 0.1,
    basePriceUsd: 4.0,
    etaMinutes: 10,
    icon: 'motorbike',
    color: '#4CAF50',
    handlingFeeUsd: 0.5,
  },
  {
    id: 'sedan',
    name: 'Sedan',
    weightRange: '15–100kg',
    maxWeightKg: 100,
    maxVolumeCbm: 0.5,
    basePriceUsd: 8.0,
    etaMinutes: 15,
    icon: 'car',
    color: '#3B82F6',
    handlingFeeUsd: 1.0,
  },
  {
    id: 'truck_1t',
    name: '1-Ton Bakkie',
    weightRange: '100–500kg',
    maxWeightKg: 500,
    maxVolumeCbm: 2.5,
    basePriceUsd: 14.0,
    etaMinutes: 18,
    icon: 'truck',
    color: '#0EA5E9',
    handlingFeeUsd: 2.5,
  },
  {
    id: 'truck_5t',
    name: '5-Ton Truck',
    weightRange: '500–2000kg',
    maxWeightKg: 2000,
    maxVolumeCbm: 10,
    basePriceUsd: 25.0,
    etaMinutes: 25,
    icon: 'truck',
    color: '#D97706',
    handlingFeeUsd: 4.0,
  },
  {
    id: 'truck_10t',
    name: '10-Ton Truck',
    weightRange: '2000–5000kg',
    maxWeightKg: 5000,
    maxVolumeCbm: 25,
    basePriceUsd: 45.0,
    etaMinutes: 30,
    icon: 'truck',
    color: '#004D40',
    handlingFeeUsd: 6.0,
  },
  {
    id: 'truck_15t',
    name: '15-Ton Truck',
    weightRange: '5000–10000kg',
    maxWeightKg: 10000,
    maxVolumeCbm: 40,
    basePriceUsd: 85.0,
    etaMinutes: 35,
    icon: 'truck',
    color: '#D32F2F',
    handlingFeeUsd: 8.0,
  },
  {
    id: 'truck_30t',
    name: '30-Ton Truck',
    weightRange: '10000–30000kg',
    maxWeightKg: 30000,
    maxVolumeCbm: 80,
    basePriceUsd: 180.0,
    etaMinutes: 45,
    icon: 'truck',
    color: '#212121',
    handlingFeeUsd: 12.0,
  },
];

export const INSURANCE_PREMIUM_PCT = 0.05;

export const DELIVERY_WINDOWS: DeliveryWindow[] = [
  { id: 'express', label: 'Express 1hr', startHour: 0, endHour: 1, priceUsd: 5.0 },
  { id: '2h', label: '2-hour window', startHour: 1, endHour: 2, priceUsd: 3.0 },
  { id: '4h', label: '4-hour window', startHour: 2, endHour: 4, priceUsd: 1.5 },
  { id: 'today', label: 'Today (by 8pm)', startHour: 4, endHour: 8, priceUsd: 0 },
];

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// Weight → vehicle assignment (PRD §3.3.1 ladder)
export function assignVehicleForWeight(weightKg: number): DeliveryVehicle {
  for (const v of VEHICLE_LADDER) {
    if (weightKg <= v.maxWeightKg) return v;
  }
  return VEHICLE_LADDER[VEHICLE_LADDER.length - 1];
}

// Volume → vehicle assignment (PRD §3.3.2, volume override)
export function assignVehicleForVolume(volumeCbm: number): DeliveryVehicle {
  for (const v of VEHICLE_LADDER) {
    if (volumeCbm <= v.maxVolumeCbm) return v;
  }
  return VEHICLE_LADDER[VEHICLE_LADDER.length - 1];
}

function tierIndex(vehicle: DeliveryVehicle): number {
  return VEHICLE_LADDER.findIndex((v) => v.id === vehicle.id);
}

// Dual-constraint snapping (PRD §3.3.3): snap by weight, upgrade if volume exceeds,
// loop until BOTH constraints are satisfied.
export function assignVehicleDual(weightKg: number, volumeCbm: number): DeliveryVehicle {
  let vehicle = assignVehicleForWeight(weightKg);
  let guard = 0;
  while (
    guard < VEHICLE_LADDER.length &&
    (volumeCbm > vehicle.maxVolumeCbm || weightKg > vehicle.maxWeightKg)
  ) {
    const idx = tierIndex(vehicle);
    vehicle = VEHICLE_LADDER[Math.min(idx + 1, VEHICLE_LADDER.length - 1)];
    guard += 1;
  }
  return vehicle;
}

// ── Deterministic price calc (PRD §3.3.7): base + distance + heavy + handling ──
export function calculateParcelPrice(
  vehicle: DeliveryVehicle,
  weightKg: number,
  distanceKm: number
): {
  basePriceUsd: number;
  distanceSurchargeUsd: number;
  heavySurchargeUsd: number;
  handlingSurchargeUsd: number;
  totalUsd: number;
} {
  const basePriceUsd = vehicle.basePriceUsd;
  const distanceSurchargeUsd = distanceKm > 10 ? (distanceKm - 10) * 0.5 : 0;
  const heavySurchargeUsd = weightKg > 100 ? 2.0 : 0;
  const handlingSurchargeUsd = vehicle.handlingFeeUsd;
  return {
    basePriceUsd: round2(basePriceUsd),
    distanceSurchargeUsd: round2(distanceSurchargeUsd),
    heavySurchargeUsd,
    handlingSurchargeUsd: round2(handlingSurchargeUsd),
    totalUsd: round2(
      basePriceUsd + distanceSurchargeUsd + heavySurchargeUsd + handlingSurchargeUsd
    ),
  };
}

// ── Deterministic volume estimate fallback (CBM) — scaled by weight ──
export function estimateVolumeCbm(weightKg: number): number {
  if (weightKg <= 15) return 0.02;
  if (weightKg <= 100) return 0.3;
  if (weightKg <= 500) return 1.0;
  if (weightKg <= 2000) return 4.0;
  if (weightKg <= 5000) return 12.0;
  if (weightKg <= 10000) return 28.0;
  return 50.0;
}

// ── Dimension volume in CBM (cm → m) ──
export function volumeFromDimensions(lengthCm: number, widthCm: number, heightCm: number): number {
  return round2((lengthCm * widthCm * heightCm) / 1_000_000);
}

// ── Geo-fence cap (PARCEL-010): residential zones cap at 5-Ton ──
export function capVehicleForZone(vehicle: DeliveryVehicle, residential: boolean): DeliveryVehicle {
  if (!residential) return vehicle;
  const fiveT = VEHICLE_LADDER.find((v) => v.id === 'truck_5t') ?? VEHICLE_LADDER[3];
  return tierIndex(vehicle) > tierIndex(fiveT) ? fiveT : vehicle;
}

// Photo weight estimation (PRD §3.3.2) — heuristic from item description + density table
const DENSITY_KG_PER_CM3: Record<string, number> = {
  electronics: 0.35,
  clothing: 0.2,
  food: 0.6,
  documents: 0.1,
  other: 0.4,
};

export function estimateWeightFromPhoto(
  description: string,
  category: string,
  volumeCm3: number
): WeightEstimate {
  const density = DENSITY_KG_PER_CM3[category] ?? DENSITY_KG_PER_CM3.other;
  const estimated = (volumeCm3 * density) / 1000;
  const confidence = description.trim().length > 0 ? 0.82 : 0.6;
  return {
    itemDescription: description.trim() || 'Unknown item',
    estimatedWeightKg: round2(Math.max(0.1, estimated)),
    confidence,
  };
}

// Delivery insurance (auto on every parcel, 5% of coverage)
export function quoteInsurance(coverageAmount: number): DeliveryInsuranceQuote {
  return {
    coverageAmount,
    premium: round2(coverageAmount * INSURANCE_PREMIUM_PCT),
    premiumPct: INSURANCE_PREMIUM_PCT * 100,
    status: 'active',
  };
}

// Smart delivery time prediction — base ETA scaled by weight + mode
export function predictDeliveryTime(
  vehicle: DeliveryVehicle,
  weightKg: number,
  distanceKm: number,
  mode: DeliveryMode
): { etaMinutes: number; confidence: number } {
  const weightFactor = Math.max(1, weightKg / 1000) * 0.4;
  const modeFactor: Record<DeliveryMode, number> = {
    ride: 1.0,
    shop: 1.1,
    eat: 0.9,
    errands: 1.15,
    business: 1.2,
  };
  const eta = Math.round(
    vehicle.etaMinutes + distanceKm * 1.5 + weightFactor * (modeFactor[mode] ?? 1)
  );
  return { etaMinutes: Math.max(5, eta), confidence: weightKg > 0 ? 0.9 : 0.7 };
}

// Delivery bundle — combine items, recommend vehicle, compute savings
export function createDeliveryBundle(items: BundleItem[], mode: DeliveryMode): DeliveryBundle {
  const totalWeightKg = round2(items.reduce((sum, i) => sum + i.weightKg, 0));
  const vehicle = assignVehicleForWeight(totalWeightKg);
  const basePrice = round2(items.reduce((sum, i) => sum + i.priceUsd, 0));
  const totalPrice = round2(Math.max(vehicle.basePriceUsd, basePrice * 0.85));
  const savingsPct = basePrice > 0 ? round2(((basePrice - totalPrice) / basePrice) * 100) : 0;
  return {
    id: `bundle_${Date.now().toString(36)}`,
    items,
    totalWeightKg,
    recommendedVehicle: vehicle,
    totalPrice,
    basePrice,
    savingsPct,
    mode,
  };
}

// 360° pre-damage audit — walkaround video at pickup (mock: 6 segments)
export function preDamageAuditSegments(): { id: string; label: string; captured: boolean }[] {
  return ['Front', 'Rear', 'Left side', 'Right side', 'Top', 'Interior'].map((label, i) => ({
    id: `seg_${i + 1}`,
    label,
    captured: false,
  }));
}

// Cold chain assurance — thermal bag photo validation
export function coldChainRequired(perishable: boolean): boolean {
  return perishable;
}

// COD escrow — cash collected at delivery held until confirmed
export function codEscrow(amountUsd: number): { held: boolean; status: 'held'; amountUsd: number } {
  return { held: true, status: 'held', amountUsd };
}

export function createDeliveryOrder(input: {
  orderId: string;
  sourceMode: DeliveryMode;
  weightKg: number;
  pickup: string;
  dropoff: string;
  coldChain: boolean;
  codAmountUsd?: number;
  insuredValue?: number;
}): DeliveryOrder {
  const vehicle = assignVehicleForWeight(input.weightKg);
  const now = new Date().toISOString();
  return {
    id: `del_${Date.now().toString(36)}`,
    orderId: input.orderId,
    sourceMode: input.sourceMode,
    vehicleId: vehicle.id,
    vehicleName: vehicle.name,
    weightKg: input.weightKg,
    pickup: input.pickup,
    dropoff: input.dropoff,
    status: 'pending',
    etaMinutes: vehicle.etaMinutes,
    insurance: input.insuredValue ? quoteInsurance(input.insuredValue) : undefined,
    coldChain: input.coldChain,
    codAmountUsd: input.codAmountUsd,
    codStatus: input.codAmountUsd ? 'pending' : undefined,
    createdAt: now,
    updatedAt: now,
  };
}
