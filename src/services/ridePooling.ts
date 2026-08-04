// ============================================
// Ride Pooling Engine — People Transport (PRD §3.1)
// Auto-match, pool discount, optimized route
// ============================================

export interface PoolPassenger {
  id: string;
  name: string;
  pickup: string;
  dropoff: string;
  rating: number;
  routeHash: string;
}

export interface PoolMatch {
  id: string;
  passenger: PoolPassenger;
  savingsUsd: number;
  savingsPct: number;
  matchScore: number;
  status: 'waiting' | 'matched' | 'in_progress' | 'completed';
  optimizedRoute?: string[];
}

export interface PoolMatchRequest {
  pickup: string;
  dropoff: string;
  baseFareUsd: number;
  routeHash: string;
}

export const POOL_MAX_DISCOUNT_PCT = 40;
export const POOL_OVERLAP_THRESHOLD = 0.5;

function overlap(a: string, b: string): number {
  const aa = new Set(a.split('→'));
  const bb = new Set(b.split('→'));
  let inter = 0;
  aa.forEach((x) => {
    if (bb.has(x)) inter += 1;
  });
  const union = aa.size + bb.size - inter;
  return union === 0 ? 0 : inter / union;
}

// Auto-match: score = route overlap + rating proximity
export function findPoolMatches(
  request: PoolMatchRequest,
  candidates: PoolPassenger[]
): PoolMatch[] {
  return candidates
    .map((c) => {
      const ov = overlap(c.routeHash, request.routeHash);
      const score = Math.round(ov * 100) / 100;
      return { passenger: c, overlap: ov, score };
    })
    .filter((m) => m.overlap >= POOL_OVERLAP_THRESHOLD)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((m) => {
      const savingsPct = Math.min(
        POOL_MAX_DISCOUNT_PCT,
        Math.round(m.score * POOL_MAX_DISCOUNT_PCT)
      );
      return {
        id: `pool_${m.passenger.id}`,
        passenger: m.passenger,
        savingsUsd: round2((request.baseFareUsd * savingsPct) / 100),
        savingsPct,
        matchScore: m.score,
        status: 'waiting' as const,
        optimizedRoute: [request.pickup, m.passenger.pickup, m.passenger.dropoff, request.dropoff],
      };
    });
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// Pool discount applied to a booking
export function applyPoolDiscount(baseFareUsd: number, savingsPct: number): number {
  return round2(baseFareUsd * (1 - Math.min(savingsPct, POOL_MAX_DISCOUNT_PCT) / 100));
}

// Estimated savings preview
export function estimatePoolSavings(baseFareUsd: number, overlapScore: number): number {
  const pct = Math.min(POOL_MAX_DISCOUNT_PCT, Math.round(overlapScore * POOL_MAX_DISCOUNT_PCT));
  return round2((baseFareUsd * pct) / 100);
}
