import { canTransition, getStatusLabel } from './statusMachine';

export type OrchestratorEventType =
  | 'leg:created'
  | 'leg:status_changed'
  | 'leg:completed'
  | 'master:created'
  | 'master:completed'
  | 'master:cancelled'
  | 'chain:triggered'
  | 'chain:completed';

export interface OrchestratorEvent {
  type: OrchestratorEventType;
  masterId: string;
  legId?: string;
  payload: Record<string, any>;
  timestamp: number;
}

export type ModeType = 'ride' | 'shop' | 'eat' | 'errands' | 'business' | 'bills';

export interface CrossModeLeg {
  legId: string;
  type: ModeType;
  orderId: string;
  description: string;
  amount: number;
  currency: 'USD' | 'ZiG';
  status: string;
  providerId?: string;
  providerName?: string;
  created_at: string;
  completed_at?: string;
  dependsOn?: string[];
  chainOrder: number;
}

export interface CrossModeMasterOrder {
  masterId: string;
  userId: string;
  legs: CrossModeLeg[];
  totalAmount: number;
  status: 'active' | 'completed' | 'cancelled' | 'partially_completed';
  escrowHold: number;
  paymentMethod: string;
  created_at: string;
  updated_at: string;
  metadata?: Record<string, any>;
}

export type ChainTrigger = 'automatic' | 'manual' | 'conditional';

export interface ChainStep {
  legType: ModeType;
  trigger: ChainTrigger;
  condition?: string;
  dependsOn: string[];
  description: string;
  estimatedAmount: number;
}

export interface ChainDefinition {
  id: string;
  name: string;
  steps: ChainStep[];
  totalEstimate: number;
}

let masterCounter = 0;

function generateMasterId(): string {
  masterCounter++;
  return `MO-${Date.now().toString(36).toUpperCase()}-${masterCounter.toString(36).toUpperCase()}`;
}

function generateLegId(): string {
  return `LEG-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export function createMasterOrder(
  userId: string,
  paymentMethod: string,
  metadata?: Record<string, any>
): CrossModeMasterOrder {
  return {
    masterId: generateMasterId(),
    userId,
    legs: [],
    totalAmount: 0,
    status: 'active',
    escrowHold: 0,
    paymentMethod,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    metadata,
  };
}

export function addLegToMaster(
  master: CrossModeMasterOrder,
  params: {
    type: ModeType;
    orderId: string;
    description: string;
    amount: number;
    currency: 'USD' | 'ZiG';
    providerId?: string;
    providerName?: string;
    dependsOn?: string[];
  }
): CrossModeMasterOrder {
  const leg: CrossModeLeg = {
    legId: generateLegId(),
    type: params.type,
    orderId: params.orderId,
    description: params.description,
    amount: params.amount,
    currency: params.currency,
    status: 'pending',
    providerId: params.providerId,
    providerName: params.providerName,
    dependsOn: params.dependsOn,
    chainOrder: master.legs.length + 1,
    created_at: new Date().toISOString(),
  };

  return {
    ...master,
    legs: [...master.legs, leg],
    totalAmount: master.totalAmount + params.amount,
    escrowHold: master.escrowHold + params.amount,
    updated_at: new Date().toISOString(),
  };
}

export function updateLegStatus(
  master: CrossModeMasterOrder,
  legId: string,
  status: string
): CrossModeMasterOrder {
  const legs = master.legs.map((l) => {
    if (l.legId !== legId) return l;
    return {
      ...l,
      status,
      completed_at: status === 'completed' ? new Date().toISOString() : l.completed_at,
    };
  });

  const allComplete = legs.every((l) => l.status === 'completed');
  const anyCancelled = legs.some((l) => l.status === 'cancelled');
  const allCancelled = legs.every((l) => l.status === 'cancelled');
  const partiallyComplete =
    legs.some((l) => l.status === 'completed') &&
    legs.some((l) => l.status !== 'completed' && l.status !== 'cancelled');

  let masterStatus: typeof master.status = 'active';
  if (allCancelled) masterStatus = 'cancelled';
  else if (allComplete) masterStatus = 'completed';
  else if (partiallyComplete) masterStatus = 'partially_completed';

  return {
    ...master,
    legs,
    status: masterStatus,
    updated_at: new Date().toISOString(),
  };
}

export function getMasterProgress(master: CrossModeMasterOrder): {
  completed: number;
  total: number;
  percent: number;
  currentStep: CrossModeLeg | null;
} {
  const total = master.legs.length;
  const completed = master.legs.filter((l) => l.status === 'completed').length;
  const currentStep =
    master.legs.find((l) => l.status === 'pending' || l.status === 'active') || null;

  return {
    completed,
    total,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
    currentStep,
  };
}

export function getReadyLegs(master: CrossModeMasterOrder): CrossModeLeg[] {
  return master.legs.filter((l) => {
    if (l.status !== 'pending') return false;
    if (!l.dependsOn || l.dependsOn.length === 0) return true;
    return l.dependsOn.every((depId) => {
      const dep = master.legs.find((ll) => ll.legId === depId);
      return dep && dep.status === 'completed';
    });
  });
}

export function getActiveLegs(master: CrossModeMasterOrder): CrossModeLeg[] {
  return master.legs.filter(
    (l) => l.status === 'active' || l.status === 'in_progress' || l.status === 'en_route'
  );
}

export function getCompletedLegs(master: CrossModeMasterOrder): CrossModeLeg[] {
  return master.legs.filter((l) => l.status === 'completed');
}

export function getPendingLegs(master: CrossModeMasterOrder): CrossModeLeg[] {
  return master.legs.filter((l) => l.status === 'pending');
}

// Chain Definitions

export const CHAIN_DEFINITIONS: Record<string, ChainDefinition> = {
  heavy_goods_delivery: {
    id: 'chain_heavy_goods',
    name: 'Shop + Tasker + Driver (Heavy Goods)',
    steps: [
      {
        legType: 'shop',
        trigger: 'automatic',
        dependsOn: [],
        description: 'Buy heavy item from shop',
        estimatedAmount: 0,
      },
      {
        legType: 'errands',
        trigger: 'automatic',
        dependsOn: ['0'],
        description: 'Tasker picks up item from shop',
        estimatedAmount: 8,
      },
      {
        legType: 'ride',
        trigger: 'automatic',
        dependsOn: ['1'],
        description: 'Driver delivers item to client (truck)',
        estimatedAmount: 15,
      },
    ],
    totalEstimate: 23,
  },
  social_combo: {
    id: 'chain_social',
    name: 'Group Ride + Eat (Social Combo)',
    steps: [
      {
        legType: 'ride',
        trigger: 'automatic',
        dependsOn: [],
        description: 'Shared ride pool to restaurant',
        estimatedAmount: 12,
      },
      {
        legType: 'eat',
        trigger: 'automatic',
        dependsOn: ['0'],
        description: 'Group order at restaurant (linked to ride)',
        estimatedAmount: 45,
      },
    ],
    totalEstimate: 57,
  },
  diaspora_package: {
    id: 'chain_diaspora',
    name: 'Diaspora Sends Package (Errands + Ride)',
    steps: [
      {
        legType: 'shop',
        trigger: 'manual',
        dependsOn: [],
        description: 'Diaspora user orders items via Concierge',
        estimatedAmount: 0,
      },
      {
        legType: 'errands',
        trigger: 'automatic',
        dependsOn: ['0'],
        description: 'Trusted tasker picks up items',
        estimatedAmount: 10,
      },
      {
        legType: 'ride',
        trigger: 'automatic',
        dependsOn: ['1'],
        description: 'Driver delivers to recipient',
        estimatedAmount: 8,
      },
    ],
    totalEstimate: 18,
  },
  business_trip: {
    id: 'chain_business',
    name: 'Business Booking + Ride',
    steps: [
      {
        legType: 'business',
        trigger: 'automatic',
        dependsOn: [],
        description: 'Book professional service',
        estimatedAmount: 25,
      },
      {
        legType: 'ride',
        trigger: 'manual',
        dependsOn: ['0'],
        description: 'Ride to provider office',
        estimatedAmount: 5,
      },
      {
        legType: 'ride',
        trigger: 'manual',
        dependsOn: ['0'],
        description: 'Ride back from appointment',
        estimatedAmount: 5,
      },
    ],
    totalEstimate: 35,
  },
  moving_house: {
    id: 'chain_moving',
    name: 'Moving House (5-Mode)',
    steps: [
      {
        legType: 'shop',
        trigger: 'automatic',
        dependsOn: [],
        description: 'Buy moving supplies (boxes, tape)',
        estimatedAmount: 40,
      },
      {
        legType: 'ride',
        trigger: 'automatic',
        dependsOn: [],
        description: 'Book moving truck (5T)',
        estimatedAmount: 50,
      },
      {
        legType: 'errands',
        trigger: 'manual',
        dependsOn: [],
        description: 'Book house cleaners',
        estimatedAmount: 35,
      },
      {
        legType: 'business',
        trigger: 'manual',
        dependsOn: [],
        description: 'Moving insurance policy',
        estimatedAmount: 20,
      },
      {
        legType: 'bills',
        trigger: 'manual',
        dependsOn: [],
        description: 'Pay outstanding utility bills',
        estimatedAmount: 60,
      },
    ],
    totalEstimate: 205,
  },
  grocery_restock: {
    id: 'chain_grocery',
    name: 'Weekly Grocery Restock (Shop + Ride)',
    steps: [
      {
        legType: 'shop',
        trigger: 'automatic',
        dependsOn: [],
        description: 'Order groceries from shop',
        estimatedAmount: 35,
      },
      {
        legType: 'ride',
        trigger: 'automatic',
        dependsOn: ['0'],
        description: 'Driver delivers groceries',
        estimatedAmount: 5,
      },
      {
        legType: 'bills',
        trigger: 'manual',
        dependsOn: [],
        description: 'Auto-pay recurring bills',
        estimatedAmount: 50,
      },
    ],
    totalEstimate: 90,
  },
  meal_prep_weekly: {
    id: 'chain_meal_prep',
    name: 'Weekly Meal Prep (Eat + Shop)',
    steps: [
      {
        legType: 'shop',
        trigger: 'automatic',
        dependsOn: [],
        description: 'Buy meal prep containers & ingredients',
        estimatedAmount: 30,
      },
      {
        legType: 'eat',
        trigger: 'automatic',
        dependsOn: ['0'],
        description: 'Order prepared meals for the week',
        estimatedAmount: 60,
      },
      {
        legType: 'ride',
        trigger: 'automatic',
        dependsOn: ['1'],
        description: 'Deliver meals to home',
        estimatedAmount: 4,
      },
    ],
    totalEstimate: 94,
  },
  airport_transfer: {
    id: 'chain_airport',
    name: 'Airport Transfer + Errand',
    steps: [
      {
        legType: 'ride',
        trigger: 'automatic',
        dependsOn: [],
        description: 'Ride to airport (XL for luggage)',
        estimatedAmount: 25,
      },
      {
        legType: 'errands',
        trigger: 'manual',
        dependsOn: ['0'],
        description: 'Tasker picks up keys & feeds pet',
        estimatedAmount: 15,
      },
      {
        legType: 'ride',
        trigger: 'manual',
        dependsOn: ['1'],
        description: 'Return ride from airport',
        estimatedAmount: 25,
      },
    ],
    totalEstimate: 65,
  },
  event_catering: {
    id: 'chain_catering',
    name: 'Event Catering (Eat + Errands + Ride)',
    steps: [
      {
        legType: 'shop',
        trigger: 'automatic',
        dependsOn: [],
        description: 'Buy party supplies & decorations',
        estimatedAmount: 50,
      },
      {
        legType: 'eat',
        trigger: 'automatic',
        dependsOn: [],
        description: 'Catering order for event',
        estimatedAmount: 120,
      },
      {
        legType: 'errands',
        trigger: 'automatic',
        dependsOn: ['0', '1'],
        description: 'Tasker sets up venue',
        estimatedAmount: 25,
      },
      {
        legType: 'ride',
        trigger: 'automatic',
        dependsOn: ['2'],
        description: 'Guests ride to venue (2x kombi)',
        estimatedAmount: 20,
      },
    ],
    totalEstimate: 215,
  },
};

export function createChainOrder(
  userId: string,
  chainId: string,
  paymentMethod: string,
  optionalAmounts?: Record<string, number>
): CrossModeMasterOrder | null {
  const chain = CHAIN_DEFINITIONS[chainId];
  if (!chain) return null;

  let master = createMasterOrder(userId, paymentMethod, { chainName: chain.name });

  chain.steps.forEach((step, idx) => {
    const amount = optionalAmounts?.[idx.toString()] ?? step.estimatedAmount;
    const orderId = `${chain.id}_step_${idx + 1}_${Date.now()}`;

    master = addLegToMaster(master, {
      type: step.legType,
      orderId,
      description: step.description,
      amount,
      currency: 'USD',
      dependsOn: step.dependsOn,
    });
  });

  return master;
}

export function getNextActionableLegs(master: CrossModeMasterOrder): CrossModeLeg[] {
  return master.legs.filter((l) => {
    if (l.status !== 'pending') return false;
    if (!l.dependsOn || l.dependsOn.length === 0) return true;
    return l.dependsOn.every((depLegId) => {
      const dep = master.legs.find((ll) => ll.legId === depLegId);
      return dep?.status === 'completed';
    });
  });
}

export function chainNeedsManualTrigger(master: CrossModeMasterOrder, chainId: string): number[] {
  const chain = CHAIN_DEFINITIONS[chainId];
  if (!chain) return [];

  return chain.steps
    .map((step, idx) => (step.trigger === 'manual' ? idx : -1))
    .filter((idx) => idx >= 0);
}

export function estimateChainTimeline(master: CrossModeMasterOrder): {
  totalLegs: number;
  parallelizable: CrossModeLeg[][];
  totalEstimatedMin: number;
} {
  const legsByDepths: Map<number, CrossModeLeg[]> = new Map();

  master.legs.forEach((l) => {
    const depth = l.dependsOn?.length ?? 0;
    if (!legsByDepths.has(depth)) legsByDepths.set(depth, []);
    legsByDepths.get(depth)!.push(l);
  });

  const parallelizable = Array.from(legsByDepths.entries())
    .sort(([a], [b]) => a - b)
    .map(([_, legs]) => legs);

  const totalMin = parallelizable.reduce((sum, group) => {
    const maxInGroup = Math.max(...group.map((l) => l.amount * 2), 15);
    return sum + maxInGroup;
  }, 0);

  return {
    totalLegs: master.legs.length,
    parallelizable,
    totalEstimatedMin: totalMin,
  };
}

export type DashboardEventType =
  | 'order:new'
  | 'order:status'
  | 'order:completed'
  | 'order:cancelled'
  | 'payment:held'
  | 'payment:released'
  | 'payment:refunded'
  | 'payment:disputed'
  | 'driver:assigned'
  | 'driver:en_route'
  | 'driver:arrived'
  | 'tasker:assigned'
  | 'tasker:checked_in'
  | 'tasker:completed'
  | 'inventory:low'
  | 'inventory:out_of_stock'
  | 'review:new'
  | 'review:flagged'
  | 'support:ticket_open'
  | 'support:ticket_resolved';

export interface DashboardEvent {
  type: DashboardEventType;
  sourceMode: ModeType;
  targetDashboard: string;
  payload: Record<string, any>;
  timestamp: number;
}

const DASHBOARD_EVENT_MATRIX: Record<
  DashboardEventType,
  { source: ModeType[]; targets: string[] }
> = {
  'order:new': {
    source: ['ride', 'shop', 'eat', 'errands', 'business'],
    targets: ['client', 'provider', 'admin'],
  },
  'order:status': {
    source: ['ride', 'shop', 'eat', 'errands', 'business'],
    targets: ['client', 'provider', 'admin'],
  },
  'order:completed': {
    source: ['ride', 'shop', 'eat', 'errands', 'business'],
    targets: ['client', 'provider', 'admin', 'support'],
  },
  'order:cancelled': {
    source: ['ride', 'shop', 'eat', 'errands', 'business'],
    targets: ['client', 'provider', 'admin', 'support'],
  },
  'payment:held': {
    source: ['ride', 'shop', 'eat', 'errands', 'business'],
    targets: ['client', 'admin'],
  },
  'payment:released': {
    source: ['ride', 'shop', 'eat', 'errands', 'business'],
    targets: ['provider', 'admin'],
  },
  'payment:refunded': {
    source: ['ride', 'shop', 'eat', 'errands', 'business'],
    targets: ['client', 'admin', 'support'],
  },
  'payment:disputed': {
    source: ['ride', 'shop', 'eat', 'errands', 'business'],
    targets: ['client', 'provider', 'admin', 'support'],
  },
  'driver:assigned': { source: ['ride', 'eat'], targets: ['client', 'driver', 'admin'] },
  'driver:en_route': { source: ['ride', 'eat'], targets: ['client', 'driver', 'admin'] },
  'driver:arrived': { source: ['ride', 'eat'], targets: ['client', 'driver', 'admin'] },
  'tasker:assigned': { source: ['errands'], targets: ['client', 'tasker', 'admin'] },
  'tasker:checked_in': { source: ['errands'], targets: ['client', 'tasker', 'admin'] },
  'tasker:completed': { source: ['errands'], targets: ['client', 'tasker', 'admin', 'support'] },
  'inventory:low': { source: ['shop'], targets: ['vendor', 'admin'] },
  'inventory:out_of_stock': { source: ['shop'], targets: ['vendor', 'admin', 'client'] },
  'review:new': {
    source: ['ride', 'shop', 'eat', 'errands', 'business'],
    targets: ['provider', 'admin'],
  },
  'review:flagged': {
    source: ['ride', 'shop', 'eat', 'errands', 'business'],
    targets: ['admin', 'support'],
  },
  'support:ticket_open': {
    source: ['ride', 'shop', 'eat', 'errands', 'business'],
    targets: ['support', 'admin'],
  },
  'support:ticket_resolved': {
    source: ['ride', 'shop', 'eat', 'errands', 'business'],
    targets: ['client', 'support'],
  },
};

export function createDashboardEvent(
  type: DashboardEventType,
  sourceMode: ModeType,
  payload: Record<string, any>
): DashboardEvent[] {
  const route = DASHBOARD_EVENT_MATRIX[type];
  if (!route) return [];
  return route.targets.map((target) => ({
    type,
    sourceMode,
    targetDashboard: target,
    payload,
    timestamp: Date.now(),
  }));
}

export enum CancellationReason {
  ClientCancel = 'client_cancelled',
  ProviderCancel = 'provider_cancelled',
  NoShow = 'no_show',
  PaymentFailed = 'payment_failed',
  Safety = 'safety',
  Other = 'other',
}

export function getMasterOrderSummary(master: CrossModeMasterOrder): {
  completedLegs: number;
  failedLegs: number;
  activeLegs: number;
  pendingLegs: number;
  totalCost: number;
  platformFees: number;
  estimatedTotalMinutes: number;
  cancellable: boolean;
} {
  const completedLegs = master.legs.filter((l) => l.status === 'completed').length;
  const failedLegs = master.legs.filter(
    (l) => l.status === 'cancelled' || l.status === 'failed'
  ).length;
  const activeLegs = master.legs.filter(
    (l) => l.status === 'active' || l.status === 'in_progress'
  ).length;
  const pendingLegs = master.legs.filter((l) => l.status === 'pending').length;
  const fees = master.legs.reduce((sum, l) => sum + l.amount * 0.1, 0);

  return {
    completedLegs,
    failedLegs,
    activeLegs,
    pendingLegs,
    totalCost: master.totalAmount,
    platformFees: Math.round(fees * 100) / 100,
    estimatedTotalMinutes: master.legs.length * 30,
    cancellable: master.status === 'active' && activeLegs === 0,
  };
}
