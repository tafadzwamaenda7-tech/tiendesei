export interface SurgeParams {
  activeRiders: number;
  availableDrivers: number;
  baseFare: number;
  timeOfDay: 'peak' | 'off_peak' | 'night';
  weatherFactor?: number;
  eventFactor?: number;
}

export interface SurgeResult {
  multiplier: number;
  adjustedFare: number;
  isSurge: boolean;
  surgeLevel: 'none' | 'low' | 'medium' | 'high' | 'extreme';
  breakdown: {
    baseFare: number;
    demandMultiplier: number;
    timeMultiplier: number;
    weatherSurcharge: number;
    eventSurcharge: number;
    total: number;
  };
}

const PEAK_HOURS = [7, 8, 9, 12, 13, 17, 18, 19];
const NIGHT_HOURS = [22, 23, 0, 1, 2, 3, 4, 5];
const BASE_TIME_MULTIPLIER: Record<string, number> = { peak: 1.2, off_peak: 1.0, night: 1.5 };
const MAX_SURGE = 3.0;
const SURGE_LEVEL_THRESHOLDS = [
  { level: 'none' as const, max: 1.0 },
  { level: 'low' as const, max: 1.3 },
  { level: 'medium' as const, max: 1.8 },
  { level: 'high' as const, max: 2.5 },
  { level: 'extreme' as const, max: MAX_SURGE },
];

export function calculateSurge(params: SurgeParams): SurgeResult {
  const {
    activeRiders,
    availableDrivers,
    baseFare,
    timeOfDay,
    weatherFactor = 1.0,
    eventFactor = 1.0,
  } = params;

  const demandRatio = availableDrivers > 0 ? activeRiders / availableDrivers : activeRiders;
  const demandMultiplier = 1.0 + demandRatio * 0.1;

  const timeMultiplier = BASE_TIME_MULTIPLIER[timeOfDay];

  let rawMultiplier = demandMultiplier * timeMultiplier * weatherFactor * eventFactor;
  rawMultiplier = Math.min(rawMultiplier, MAX_SURGE);

  const multiplier = Math.round(rawMultiplier * 100) / 100;
  const adjustedFare = Math.round(baseFare * multiplier * 100) / 100;

  const surgeLevel = SURGE_LEVEL_THRESHOLDS.find((t) => multiplier <= t.max)?.level || 'extreme';

  return {
    multiplier,
    adjustedFare,
    isSurge: multiplier > 1.0,
    surgeLevel,
    breakdown: {
      baseFare,
      demandMultiplier,
      timeMultiplier,
      weatherSurcharge: (weatherFactor - 1) * baseFare,
      eventSurcharge: (eventFactor - 1) * baseFare,
      total: adjustedFare,
    },
  };
}

export function getTimeOfDay(hour: number): 'peak' | 'off_peak' | 'night' {
  if (PEAK_HOURS.includes(hour)) return 'peak';
  if (NIGHT_HOURS.includes(hour)) return 'night';
  return 'off_peak';
}

export function estimateRideFare(
  distanceKm: number,
  durationMin: number,
  vehicleType: string,
  surgeMultiplier = 1.0
): number {
  const baseRates: Record<string, { base: number; perKm: number; perMin: number }> = {
    sedan: { base: 2.0, perKm: 1.2, perMin: 0.15 },
    xl: { base: 3.5, perKm: 1.8, perMin: 0.25 },
    premium: { base: 5.0, perKm: 2.5, perMin: 0.35 },
    bike: { base: 1.0, perKm: 0.7, perMin: 0.1 },
    kombi: { base: 0.5, perKm: 0.3, perMin: 0.05 },
    bus: { base: 0.3, perKm: 0.2, perMin: 0.03 },
    truck_5t: { base: 8.0, perKm: 3.0, perMin: 0.5 },
    truck_15t: { base: 12.0, perKm: 4.5, perMin: 0.75 },
    truck_30t: { base: 18.0, perKm: 6.0, perMin: 1.0 },
  };

  const rates = baseRates[vehicleType];
  if (!rates) return 0;

  const fare = rates.base + rates.perKm * distanceKm + rates.perMin * durationMin;
  return Math.round(fare * surgeMultiplier * 100) / 100;
}

export function calculateCancellationFee(
  mode: string,
  fareOrBudget: number,
  timeElapsedMin: number
): { fee: number; reason: string } {
  const cancellationPolicies: Record<
    string,
    { freeWindowMin: number; percent: number; maxFee: number }
  > = {
    ride: { freeWindowMin: 2, percent: 0.15, maxFee: 10 },
    shop: { freeWindowMin: 5, percent: 0.05, maxFee: 5 },
    eat: { freeWindowMin: 3, percent: 0.1, maxFee: 8 },
    errands: { freeWindowMin: 5, percent: 0.1, maxFee: 8 },
    business: { freeWindowMin: 10, percent: 0.2, maxFee: 25 },
  };
  const policy = cancellationPolicies[mode] ?? { freeWindowMin: 5, percent: 0.1, maxFee: 5 };
  if (timeElapsedMin <= policy.freeWindowMin) {
    return { fee: 0, reason: 'Within free cancellation window' };
  }
  const fee = Math.min(fareOrBudget * policy.percent, policy.maxFee);
  return {
    fee: Math.round(fee * 100) / 100,
    reason: `Cancelled after ${timeElapsedMin}min — ${policy.percent * 100}% fee applies`,
  };
}
