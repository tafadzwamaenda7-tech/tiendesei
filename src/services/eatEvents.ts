export type EatStage = 'placed' | 'confirmed' | 'preparing' | 'ready' | 'picked_up' | 'delivered';

export type EatOrderEventType =
  | 'eat.order_placed'
  | 'eat.order_confirmed'
  | 'eat.prep_started'
  | 'eat.order_ready'
  | 'eat.driver_assigned'
  | 'eat.driver_picked_up'
  | 'eat.order_delivered'
  | 'eat.cold_food_dispute'
  | 'eat.dietary_acknowledged';

export interface EatOrderEvent {
  id: string;
  orderId: string;
  type: EatOrderEventType;
  ts: string;
  payload?: Record<string, unknown>;
}

export type OrderLifecycleStatus =
  | 'pending'
  | 'processing'
  | 'in_transit'
  | 'out_for_delivery'
  | 'completed'
  | 'canceled'
  | 'disputed';

export interface EatFlashDeal {
  id: string;
  mode: 'eat';
  title: string;
  discountPct: number;
  active: boolean;
}

export const EAT_STAGE_SEQUENCE: EatStage[] = [
  'placed',
  'confirmed',
  'preparing',
  'ready',
  'picked_up',
  'delivered',
];

export const EAT_STAGE_EVENT: Record<EatStage, EatOrderEventType> = {
  placed: 'eat.order_placed',
  confirmed: 'eat.order_confirmed',
  preparing: 'eat.prep_started',
  ready: 'eat.order_ready',
  picked_up: 'eat.driver_picked_up',
  delivered: 'eat.order_delivered',
};

export const EAT_STAGE_LABEL: Record<EatStage, string> = {
  placed: 'Order Placed',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready: 'Ready for Pickup',
  picked_up: 'Picked Up',
  delivered: 'Delivered',
};

export function eatStageToStatus(stage: EatStage): OrderLifecycleStatus {
  switch (stage) {
    case 'placed':
      return 'pending';
    case 'confirmed':
    case 'preparing':
      return 'processing';
    case 'ready':
      return 'in_transit';
    case 'picked_up':
      return 'out_for_delivery';
    case 'delivered':
      return 'completed';
  }
}

export function eatStageDurationSeconds(stage: EatStage): number {
  switch (stage) {
    case 'placed':
      return 12;
    case 'confirmed':
      return 8;
    case 'preparing':
      return 20;
    case 'ready':
      return 12;
    case 'picked_up':
      return 15;
    case 'delivered':
      return 0;
  }
}

export function nextEatStage(stage: EatStage): EatStage | null {
  const idx = EAT_STAGE_SEQUENCE.indexOf(stage);
  if (idx < 0 || idx >= EAT_STAGE_SEQUENCE.length - 1) return null;
  return EAT_STAGE_SEQUENCE[idx + 1];
}

let eventCounter = 0;

export function createEatOrderEvent(
  orderId: string,
  type: EatOrderEventType,
  payload?: Record<string, unknown>
): EatOrderEvent {
  eventCounter++;
  return {
    id: `EAT-${Date.now().toString(36).toUpperCase()}-${eventCounter.toString(36).toUpperCase()}`,
    orderId,
    type,
    ts: new Date().toISOString(),
    payload,
  };
}

export function formatEventTs(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}
