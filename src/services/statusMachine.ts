export type RideStatus =
  | 'searching'
  | 'accepted'
  | 'en_route'
  | 'arrived'
  | 'in_progress'
  | 'completed'
  | 'canceled'
  | 'no_drivers';
export type RideSubStatus =
  'idle' | 'pool_matching' | 'waiting_for_driver' | 'driver_arriving' | 'on_trip' | 'completed';
export type ShopOrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'ready_for_pickup'
  | 'picked_up'
  | 'in_transit'
  | 'delivered'
  | 'completed'
  | 'cancelled'
  | 'refunded';
export type EatOrderStatus =
  | 'placed'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'completed'
  | 'cancelled'
  | 'refunded';
export type EatPrepStatus = 'pending' | 'prepping' | 'cooked' | 'packed' | 'ready_for_pickup';
export type ErrandStatus =
  | 'posted'
  | 'accepted'
  | 'en_route'
  | 'checked_in'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'disputed'
  | 'auto_released';
export type BusinessStatus =
  'pending_confirmation' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'refunded';
export type MasterOrderStatus = 'active' | 'completed' | 'cancelled' | 'partially_completed';

export type GenericStatus =
  RideStatus | ShopOrderStatus | EatOrderStatus | ErrandStatus | BusinessStatus;

export interface StateTransition {
  from: string[];
  to: string;
  label: string;
  requires?: string[];
  autoTransitionMs?: number;
}

export interface StateMachine {
  mode: string;
  states: string[];
  initialState: string;
  transitions: StateTransition[];
}

const RIDE_MACHINE: StateMachine = {
  mode: 'ride',
  states: [
    'searching',
    'accepted',
    'en_route',
    'arrived',
    'in_progress',
    'completed',
    'canceled',
    'no_drivers',
  ],
  initialState: 'searching',
  transitions: [
    {
      from: ['searching'],
      to: 'accepted',
      label: 'Driver accepts ride',
      requires: ['driver_found'],
    },
    {
      from: ['searching'],
      to: 'no_drivers',
      label: 'No drivers available',
      autoTransitionMs: 30000,
    },
    { from: ['no_drivers'], to: 'searching', label: 'Retry searching (expanded radius)' },
    { from: ['accepted'], to: 'en_route', label: 'Driver starts moving to pickup' },
    { from: ['en_route'], to: 'arrived', label: 'Driver arrives at pickup' },
    { from: ['arrived'], to: 'in_progress', label: 'Trip starts', requires: ['passenger_boarded'] },
    {
      from: ['in_progress'],
      to: 'completed',
      label: 'Trip completed',
      requires: ['driver_ends_trip', 'payment_released'],
    },
    { from: ['searching', 'accepted'], to: 'canceled', label: 'Ride cancelled' },
  ],
};

const SHOP_ORDER_MACHINE: StateMachine = {
  mode: 'shop',
  states: [
    'pending',
    'confirmed',
    'processing',
    'ready_for_pickup',
    'picked_up',
    'in_transit',
    'delivered',
    'completed',
    'cancelled',
    'refunded',
  ],
  initialState: 'pending',
  transitions: [
    {
      from: ['pending'],
      to: 'confirmed',
      label: 'Merchant confirms order',
      requires: ['payment_held'],
    },
    {
      from: ['pending'],
      to: 'cancelled',
      label: 'Order cancelled before processing',
      autoTransitionMs: 86400000,
    },
    { from: ['confirmed'], to: 'processing', label: 'Merchant starts processing' },
    { from: ['processing'], to: 'ready_for_pickup', label: 'Item ready for pickup/delivery' },
    { from: ['ready_for_pickup'], to: 'picked_up', label: 'Item picked up by driver/courier' },
    { from: ['picked_up'], to: 'in_transit', label: 'Item in transit' },
    { from: ['in_transit'], to: 'delivered', label: 'Item delivered to customer' },
    {
      from: ['delivered'],
      to: 'completed',
      label: 'Customer confirms receipt',
      requires: ['payment_released'],
    },
    {
      from: ['processing', 'ready_for_pickup'],
      to: 'cancelled',
      label: 'Order cancelled (refund)',
    },
    { from: ['cancelled'], to: 'refunded', label: 'Payment refunded' },
  ],
};

const EAT_ORDER_MACHINE: StateMachine = {
  mode: 'eat',
  states: [
    'placed',
    'confirmed',
    'preparing',
    'ready',
    'out_for_delivery',
    'delivered',
    'completed',
    'cancelled',
    'refunded',
  ],
  initialState: 'placed',
  transitions: [
    {
      from: ['placed'],
      to: 'confirmed',
      label: 'Restaurant confirms order',
      requires: ['payment_held'],
    },
    {
      from: ['placed'],
      to: 'cancelled',
      label: 'Order cancelled before prep',
      autoTransitionMs: 300000,
    },
    { from: ['confirmed'], to: 'preparing', label: 'Restaurant starts cooking' },
    { from: ['preparing'], to: 'ready', label: 'Food ready for pickup' },
    {
      from: ['ready'],
      to: 'out_for_delivery',
      label: 'Driver picks up and heads out',
      requires: ['driver_assigned'],
    },
    { from: ['out_for_delivery'], to: 'delivered', label: 'Food delivered to customer' },
    { from: ['delivered'], to: 'completed', label: 'Customer confirms (auto-release escrow)' },
    {
      from: ['confirmed', 'preparing'],
      to: 'cancelled',
      label: 'Order cancelled (partial refund)',
    },
    { from: ['cancelled'], to: 'refunded', label: 'Full/partial refund processed' },
  ],
};

const ERRAND_MACHINE: StateMachine = {
  mode: 'errands',
  states: [
    'posted',
    'accepted',
    'en_route',
    'checked_in',
    'in_progress',
    'completed',
    'cancelled',
    'disputed',
    'auto_released',
  ],
  initialState: 'posted',
  transitions: [
    {
      from: ['posted'],
      to: 'accepted',
      label: 'Tasker accepts task',
      requires: ['tasker_assigned'],
    },
    { from: ['accepted'], to: 'en_route', label: 'Tasker is en route' },
    {
      from: ['en_route'],
      to: 'checked_in',
      label: 'Tasker checks in (GPS verified)',
      requires: ['gps_verified'],
    },
    { from: ['checked_in'], to: 'in_progress', label: 'Tasker starts work' },
    {
      from: ['in_progress'],
      to: 'completed',
      label: 'Tasker checks out',
      requires: ['checklist_complete', 'gps_verified'],
    },
    {
      from: ['completed'],
      to: 'auto_released',
      label: 'Auto-release escrow (no client response)',
      autoTransitionMs: 7200000,
    },
    {
      from: ['completed', 'in_progress', 'checked_in'],
      to: 'disputed',
      label: 'Client disputes completion',
    },
    { from: ['posted', 'accepted'], to: 'cancelled', label: 'Task cancelled' },
  ],
};

const BUSINESS_MACHINE: StateMachine = {
  mode: 'business',
  states: [
    'pending_confirmation',
    'confirmed',
    'in_progress',
    'completed',
    'cancelled',
    'refunded',
  ],
  initialState: 'pending_confirmation',
  transitions: [
    {
      from: ['pending_confirmation'],
      to: 'confirmed',
      label: 'Professional confirms booking',
      requires: ['payment_held'],
    },
    { from: ['pending_confirmation'], to: 'cancelled', label: 'Booking cancelled (no charge)' },
    { from: ['confirmed'], to: 'in_progress', label: 'Service started' },
    {
      from: ['in_progress'],
      to: 'completed',
      label: 'Service completed',
      requires: ['client_confirmed', 'payment_released'],
    },
    { from: ['confirmed', 'in_progress'], to: 'cancelled', label: 'Booking cancelled (refund)' },
    { from: ['cancelled'], to: 'refunded', label: 'Refund processed' },
  ],
};

const MACHINES: Record<string, StateMachine> = {
  ride: RIDE_MACHINE,
  shop: SHOP_ORDER_MACHINE,
  eat: EAT_ORDER_MACHINE,
  errands: ERRAND_MACHINE,
  business: BUSINESS_MACHINE,
};

export function getMachine(mode: string): StateMachine | undefined {
  return MACHINES[mode];
}

export function canTransition(mode: string, from: string, to: string): boolean {
  const machine = MACHINES[mode];
  if (!machine) return false;
  return machine.transitions.some((t) => t.from.includes(from) && t.to === to);
}

export function isValidTransition(
  mode: string,
  from: string,
  to: string
): StateTransition | undefined {
  const machine = MACHINES[mode];
  if (!machine) return undefined;
  return machine.transitions.find((t) => t.from.includes(from) && t.to === to);
}

export function getAllowedNextStates(
  mode: string,
  current: string
): { to: string; label: string }[] {
  const machine = MACHINES[mode];
  if (!machine) return [];
  return machine.transitions
    .filter((t) => t.from.includes(current))
    .map((t) => ({ to: t.to, label: t.label }));
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    searching: 'Searching for driver',
    accepted: 'Driver accepted',
    en_route: 'Driver en route',
    arrived: 'Driver arrived',
    in_progress: 'In progress',
    completed: 'Completed',
    canceled: 'Cancelled',
    no_drivers: 'No drivers available',
    pending: 'Pending',
    confirmed: 'Confirmed',
    processing: 'Processing',
    ready_for_pickup: 'Ready for pickup',
    picked_up: 'Picked up',
    in_transit: 'In transit',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    refunded: 'Refunded',
    placed: 'Order placed',
    preparing: 'Preparing',
    ready: 'Ready',
    out_for_delivery: 'Out for delivery',
    posted: 'Posted',
    checked_in: 'Checked in',
    disputed: 'Disputed',
    auto_released: 'Auto-released',
    pending_confirmation: 'Pending confirmation',
  };
  return labels[status] || status;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    searching: '#F59E0B',
    accepted: '#3B82F6',
    en_route: '#8B5CF6',
    arrived: '#10B981',
    in_progress: '#3B82F6',
    completed: '#10B981',
    canceled: '#EF4444',
    no_drivers: '#EF4444',
    pending: '#F59E0B',
    confirmed: '#3B82F6',
    processing: '#8B5CF6',
    ready_for_pickup: '#10B981',
    picked_up: '#3B82F6',
    in_transit: '#8B5CF6',
    delivered: '#10B981',
    cancelled: '#EF4444',
    refunded: '#F59E0B',
    placed: '#F59E0B',
    preparing: '#F97316',
    ready: '#10B981',
    out_for_delivery: '#3B82F6',
    posted: '#F59E0B',
    checked_in: '#3B82F6',
    disputed: '#EF4444',
    auto_released: '#8B5CF6',
    pending_confirmation: '#F59E0B',
  };
  return colors[status] || '#6B7280';
}
