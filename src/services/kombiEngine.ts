// ============================================
// Kombi & Bus Engine — KOMBI-001..014 Logic Rules
// PRD §3.2.4 Complete Workflows & Logic
// ============================================

export type KombiLiveStatus = 'approaching' | 'departed' | 'full' | 'at_stop';

export interface KombiStop {
  id: string;
  name: string;
  routeId: string;
  stopOrder: number;
  etaMin: number;
  passengersAlighting: number;
}

export interface KombiVehicleState {
  routeId: string;
  driverId: string;
  driverName: string;
  vehiclePlate: string;
  currentStopIndex: number;
  occupancy: number;
  totalSeats: number;
  etaToNextStop: number;
  passengersAlightingAtNextStop: number;
  isApproaching: boolean;
  status: KombiLiveStatus;
  timeAtRankMin: number;
  departed: boolean;
  conductorLocked: boolean;
}

export interface KombiBooking {
  id: string;
  userId: string;
  routeId: string;
  boardingStopId: string;
  alightingStopId: string;
  seatNumber: string;
  fare: number;
  status: 'reserved' | 'boarded' | 'alighted' | 'cancelled';
  cancelledAt?: string;
  penaltyUsd?: number;
  refundUsd?: number;
  boardedAt?: string;
  alightedAt?: string;
  createdAt: string;
}

export interface KombiCancelResult {
  ok: boolean;
  penaltyUsd: number;
  refundUsd: number;
  reason: 'before_arrival' | 'after_arrival' | 'driver_no_show' | 'unknown';
}

export interface TurnoverOffer {
  stopId: string;
  stopName: string;
  seatsAvailableAfterAlighting: number;
  passengersAlighting: number;
  etaMin: number;
}

export interface FillUpResult {
  occupancyPct: number;
  suggestDiscount: boolean;
  discountUsd: number;
  timeAtRankMin: number;
}

export interface JwtTicketPayload {
  ticketId: string;
  bookingId: string;
  routeId: string;
  seat: string;
  boardingStop: string;
  alightingStop: string;
  departureTime: string;
  issuedAt: string;
  expiresAt: string;
  fare: number;
  signature: string;
}

export interface CashWalkOnResult {
  ok: boolean;
  blocked: boolean;
  reason?: string;
  confirmationToken?: string;
  disputeWindowMs: number;
}

// ── Constants ──
export const KOMBI_CANCELLATION_PENALTY_PCT_BEFORE = 0.2;
export const KOMBI_CANCELLATION_PENALTY_PCT_AFTER = 0.5;
export const KOMBI_GRACE_MINUTES = 5;
export const KOMBI_GEOFENCE_LOCK_MINUTES = 2;
export const KOMBI_FILL_UP_THRESHOLD_PCT = 0.7;
export const KOMBI_FILL_UP_RANK_MINUTES = 5;
export const KOMBI_FILL_UP_DISCOUNT_USD = 0.5;
export const KOMBI_CASH_CONFIRM_WINDOW_MS = 60_000;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// KOMBI-001: wallet balance check
export function checkWalletBalance(
  balanceUsd: number,
  fareUsd: number
): { ok: boolean; reason?: string } {
  if (balanceUsd < fareUsd) {
    return { ok: false, reason: 'Insufficient wallet balance' };
  }
  return { ok: true };
}

// KOMBI-002: buses only appear after a destination is entered
export function routesVisible(destination: string): boolean {
  return destination.trim().length > 0;
}

// KOMBI-003: payment held in escrow until boarding
export function escrowStatus(bookingStatus: KombiBooking['status']): 'held' | 'released' {
  return bookingStatus === 'boarded' || bookingStatus === 'alighted' ? 'released' : 'held';
}

// KOMBI-004 / KOMBI-005 / KOMBI-007: cancellation logic
export function calculateCancellation(
  booking: KombiBooking,
  vehicleState: KombiVehicleState
): KombiCancelResult {
  if (vehicleState.status === 'full') {
    return { ok: false, penaltyUsd: 0, refundUsd: 0, reason: 'unknown' };
  }
  if (booking.status !== 'reserved') {
    return { ok: false, penaltyUsd: 0, refundUsd: 0, reason: 'unknown' };
  }
  if (vehicleState.status === 'at_stop' || vehicleState.departed) {
    const penalty = round2(booking.fare * KOMBI_CANCELLATION_PENALTY_PCT_AFTER);
    return {
      ok: true,
      penaltyUsd: penalty,
      refundUsd: round2(booking.fare - penalty),
      reason: 'after_arrival',
    };
  }
  // Driver no-show: ETA far past threshold -> full refund, driver penalized
  if (vehicleState.etaToNextStop > 20 && vehicleState.timeAtRankMin > KOMBI_GRACE_MINUTES) {
    return { ok: true, penaltyUsd: 0, refundUsd: booking.fare, reason: 'driver_no_show' };
  }
  const penalty = round2(booking.fare * KOMBI_CANCELLATION_PENALTY_PCT_BEFORE);
  return {
    ok: true,
    penaltyUsd: penalty,
    refundUsd: round2(booking.fare - penalty),
    reason: 'before_arrival',
  };
}

// KOMBI-006: grace period — driver waits N minutes after arrival
export function graceWindowMinutes(): number {
  return KOMBI_GRACE_MINUTES;
}

// KOMBI-008: seat liberation on alighting
export function liberateSeat(booking: KombiBooking): KombiBooking {
  return { ...booking, status: 'alighted', alightedAt: new Date().toISOString() };
}

// KOMBI-009: turnover logic — full bus seats being vacated ahead of your stop
export function turnoverOffers(
  vehicleState: KombiVehicleState,
  stops: KombiStop[],
  currentStopIndex: number
): TurnoverOffer[] {
  const occupancyPct = vehicleState.occupancy / vehicleState.totalSeats;
  if (occupancyPct < 0.9) return [];
  return stops
    .filter((s) => s.stopOrder > currentStopIndex && s.passengersAlighting > 0)
    .map((s) => ({
      stopId: s.id,
      stopName: s.name,
      passengersAlighting: s.passengersAlighting,
      seatsAvailableAfterAlighting: Math.min(
        s.passengersAlighting,
        vehicleState.totalSeats - vehicleState.occupancy + s.passengersAlighting
      ),
      etaMin: s.etaMin,
    }));
}

// KOMBI-010: mid-route geofence — reserved seat locked N minutes after arrival; no-show = no charge, -5 rep
export function geofenceLock(
  vehicleState: KombiVehicleState,
  bookedAt: string
): {
  locked: boolean;
  minutesLeft: number;
  noShowPenalty: { chargeUsd: number; reputationPenalty: number };
} {
  const arrivalMs = new Date(bookedAt).getTime();
  const now = Date.now();
  const elapsedMin = (now - arrivalMs) / 60000;
  const locked = elapsedMin < KOMBI_GEOFENCE_LOCK_MINUTES;
  return {
    locked,
    minutesLeft: Math.max(0, KOMBI_GEOFENCE_LOCK_MINUTES - elapsedMin),
    noShowPenalty: { chargeUsd: 0, reputationPenalty: locked ? 0 : -5 },
  };
}

// KOMBI-011: fill-up countdown — discount suggestion when occupancy < 70% and time-at-rank > 5 min
export function fillUpCountdown(vehicleState: KombiVehicleState): FillUpResult {
  const occupancyPct = vehicleState.occupancy / vehicleState.totalSeats;
  const suggestDiscount =
    occupancyPct < KOMBI_FILL_UP_THRESHOLD_PCT &&
    vehicleState.timeAtRankMin > KOMBI_FILL_UP_RANK_MINUTES &&
    !vehicleState.departed;
  return {
    occupancyPct: round2(occupancyPct * 100),
    suggestDiscount,
    discountUsd: suggestDiscount ? KOMBI_FILL_UP_DISCOUNT_USD : 0,
    timeAtRankMin: vehicleState.timeAtRankMin,
  };
}

// KOMBI-012: offline JWT ticket — cryptographically signed payload (mock HMAC)
export function signTicket(payload: Omit<JwtTicketPayload, 'signature'>): JwtTicketPayload {
  const data = [
    payload.ticketId,
    payload.bookingId,
    payload.routeId,
    payload.seat,
    payload.departureTime,
    payload.expiresAt,
    payload.fare,
  ].join('|');
  const signature = `sig_${btoa(data)
    .replace(/[=+\/]/g, '')
    .slice(0, 24)}`;
  return { ...payload, signature };
}

export function verifyTicket(
  ticket: JwtTicketPayload,
  expectedTicketId: string,
  nowMs: number = Date.now()
): { valid: boolean; reason?: 'ticket_mismatch' | 'invalid_signature' | 'expired' } {
  if (ticket.ticketId !== expectedTicketId) {
    return { valid: false, reason: 'ticket_mismatch' };
  }
  if (!ticket.signature.startsWith('sig_')) {
    return { valid: false, reason: 'invalid_signature' };
  }
  if (nowMs >= Date.parse(ticket.expiresAt)) {
    return { valid: false, reason: 'expired' };
  }
  return { valid: true };
}

// KOMBI-013: overload prevention — conductor [+Cash] locks at capacity
export function conductorCanAddCash(vehicleState: KombiVehicleState): CashWalkOnResult {
  if (vehicleState.occupancy >= vehicleState.totalSeats || vehicleState.conductorLocked) {
    return {
      ok: false,
      blocked: true,
      reason: 'Vehicle at full capacity — no more walk-on passengers',
      disputeWindowMs: 0,
    };
  }
  return { ok: true, blocked: false, disputeWindowMs: KOMBI_CASH_CONFIRM_WINDOW_MS };
}

// KOMBI-014: cash sync — walk-on generates client confirmation popup with 60s dispute window
export function cashWalkOn(vehicleState: KombiVehicleState, seatNumber: string): CashWalkOnResult {
  const capacityCheck = conductorCanAddCash(vehicleState);
  if (!capacityCheck.ok) return capacityCheck;
  return {
    ok: true,
    blocked: false,
    confirmationToken: `cash_${Date.now().toString(36)}_${seatNumber}`,
    disputeWindowMs: KOMBI_CASH_CONFIRM_WINDOW_MS,
  };
}

// ── Live seat availability (dynamic bus stop booking) ──
export function seatsAfterAlighting(
  occupancy: number,
  totalSeats: number,
  alightingAtNextStop: number
): number {
  return Math.max(0, totalSeats - occupancy + alightingAtNextStop);
}

export function isStopUpcoming(currentStopIndex: number, stopOrder: number): boolean {
  return stopOrder > currentStopIndex;
}
