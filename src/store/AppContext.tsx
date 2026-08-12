import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useMemo,
} from 'react';
import {
  Mode,
  ErrandTask,
  TaskStatus,
  ErrandsHistoryEntry,
  ErrandsChatMessage,
  CravingsList,
  MasterOrder,
  MasterOrderLeg,
  User,
  UserRole,
  DriverVerification,
  SobrietyCheck,
  SobrietyDeclaration,
  SobrietyTrigger,
  MenuItem,
} from '../types';
import {
  SubAccount,
  SubAccountTransaction,
  SubAccountReleaseMethod,
  TriggerEvent,
  TriggerLog,
  AccountDeletionRequest,
  DeletionLog,
  ScreenVibe,
  VibeConfig,
  ReceiptPersonalization,
  Shift,
  DriverAvailabilityWindow,
  TaskerAvailability,
  GiftCard,
  LoyaltyAccount,
  LoyaltyTier,
  WaitlistEntry,
  InventoryReservation,
  OrderMergeOffer,
  ServicePackage,
  SubscriptionOrder,
  PriceAlert,
  MemoryLaneEntry,
  SurpriseMoment,
  UserMood,
  MoodState,
  ProviderTimeOff,
  WorkerOffboarding,
  DriverVehicle,
  TaskDependency,
  DynamicGreeting,
  CommunityVibe,
  SoundSettings,
  HapticSettings,
  AvatarCustomization,
} from '../types/prd';
import { currentUser, mockUsers, mockMenuItems, mockTaskers } from '../data/mockData';
import { Shipment, ShipmentStatus, MOCK_SHIPMENTS } from '../data/parcelMock';
import {
  createEscrow,
  releaseEscrow,
  refundEscrowPartial,
  splitEscrow,
  PayeeSplit,
  EscrowTransaction,
  EscrowStatus,
} from '../services/escrow';
import { createDeliveryBundle } from '../services/deliveryEngine';
import { calculateGroupBuyDiscount } from '../engine/ServiceOrchestrationEngine';
import { matchRideDrivers, matchErrandTaskers } from '../services/matching';
import {
  createUrgentAuction,
  submitBid,
  resolveAuction,
  AuctionBidder,
} from '../services/taskAuction';
import {
  REPORT_BLOCK_HOURS,
  buildBlockUntil,
  buildInitialDriverVerification,
  createDriverReportCheck,
  evaluateSobriety,
  getPenaltyForViolation,
  getSobrietyDeclarationExpiry,
  isPermanentlyBanned,
  isSobrietyBlocked,
  recordSobrietyResult,
} from '../services/driverSafety';
import {
  DriverProfile,
  Challenge,
  generateDailyChallenges,
  claimChallengeReward,
} from '../services/driverGrowth';
import {
  TRIGGER_DEFINITIONS,
  executeTrigger,
  createDeletionRequest,
  createDeletionLog,
  VIBE_CONFIGS,
  getVibeConfig,
  createDefaultReceiptPersonalization,
  personalizeReceiptMessage,
  createShift,
  confirmShift,
  declineShift,
  createDriverAvailability,
  createTaskerAvailability,
  createGiftCard,
  redeemGiftCard,
  getLoyaltyTier,
  getLoyaltyDiscount,
  addLoyaltyPoints,
  joinWaitlist,
  notifyWaitlistUser,
  createInventoryReservation,
  createOrderMergeOffer,
  createServicePackage,
  createSubscriptionOrder,
  createPriceAlert,
  checkPriceAlertTriggered,
  createMemoryLaneEntry,
  createSurpriseMoment,
  detectMoodByTime,
  createMoodState,
  createProviderTimeOff,
  initiateWorkerOffboarding,
  completeWorkerOffboarding,
  createDriverVehicle,
  setActiveVehicle,
  setDefaultVehicle,
  createTaskDependency,
  updateDependencyStatus,
  getTimeBasedGreeting,
  getCommunityVibes,
  DEFAULT_SOUND_SETTINGS,
  DEFAULT_HAPTIC_SETTINGS,
  createAvatarCustomization,
} from '../services/prdServices';
import { createWhiteLabelConfig, WhiteLabelConfig } from '../services/whiteLabel';
import {
  createSubAccount,
  processSubAccountSpend,
  evaluateReleaseApproval,
  generateQRCodePayload,
  generateSmsPin,
  topUpSubAccount,
  suspendSubAccount,
  reactivateSubAccount,
  isSubAccountLowBalance,
} from '../services/subAccount';
import {
  EatStage,
  EatOrderEvent,
  EAT_STAGE_LABEL,
  EAT_STAGE_EVENT,
  eatStageToStatus,
  eatStageDurationSeconds,
  nextEatStage,
  createEatOrderEvent,
  EatFlashDeal,
} from '../services/eatEvents';

export interface CartItemType {
  id: string;
  name: string;
  variant?: string;
  qty: number;
  price: { usd: number; zig: number };
  mode: Mode;
  vendor: string;
  image?: string;
  dietary?: string[];
}

export interface CartReservation {
  id: string;
  items: CartItemType[];
  createdAt: string;
  expiresAt: string;
}

export interface BundleSuggestion {
  id: string;
  title: string;
  description: string;
  mode: Mode;
  baseTotalUsd: number;
  bundleTotalUsd: number;
  savingsUsd: number;
  savingsPct: number;
  items: CartItemType[];
}

export interface GroupBuyState {
  active: boolean;
  participants: number;
  discountPct: number;
}

export interface BillSplitEntry {
  payeeId: string;
  payeeName: string;
  amount: number;
}

export type AssignmentStatus = 'idle' | 'dispatching' | 'assigned' | 'no_match';

export interface DispatchCandidate {
  providerId: string;
  name: string;
  rating: number;
  vehicle: string;
  distanceKm: number;
  etaMinutes: number;
  score: number;
}

export interface DispatchResult {
  requestId: string;
  mode: Mode;
  status: AssignmentStatus;
  candidate: DispatchCandidate | null;
  at: string;
  reason?: string;
}

export interface HotSwapLog {
  id: string;
  orderId: string;
  mode: Mode;
  from: string;
  to: string;
  reason: string;
  at: string;
}

export type SyncTier = 'critical' | 'batch' | 'queued';

export interface SyncEvent {
  id: string;
  kind: string;
  tier: SyncTier;
  at: string;
  synced: boolean;
  entity?: string;
}

export interface LastSyncMap {
  critical: number;
  batch: number;
  queued: number;
}

export interface GeofenceState {
  active: boolean;
  nearPickup: boolean;
  lastDistanceM: number;
  alerted: boolean;
}

export interface GoodwillCredit {
  id: string;
  orderId: string;
  amountUsd: number;
  reason: string;
  at: string;
}

export interface SosAlert {
  id: string;
  scope: string;
  context: string;
  status: 'active' | 'resolved';
  at: string;
}

export type RtEventKind =
  | 'order.placed'
  | 'payment.held'
  | 'payment.released'
  | 'stock.decremented'
  | 'stock.low'
  | 'ride.status'
  | 'ride.qr_verified'
  | 'eat.stage'
  | 'dispatch.assigned'
  | 'dispatch.hot_swap'
  | 'pick.batch_done'
  | 'safety.goodwill'
  | 'safety.sos'
  | 'safety.sos_resolved'
  | 'worker.clocked_in'
  | 'worker.clocked_out'
  | 'eta.recalc'
  | 'geofence.near';

export interface RtEvent {
  id: string;
  kind: RtEventKind;
  entityType: 'order' | 'ride' | 'stock' | 'dispatch' | 'worker' | 'safety' | 'system';
  entityId?: string;
  title: string;
  detail?: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
  at: string;
}

export interface StockItem {
  id: string;
  name: string;
  category: string;
  qty: number;
  min: number;
  unit: string;
  priceUsd: number;
}

export interface PickTask {
  id: string;
  orderId: string;
  itemName: string;
  qty: number;
  aisle: string;
  batchId: string;
  done: boolean;
}

export interface PickBatch {
  id: string;
  label: string;
  savingsUsd: number;
  done: boolean;
}

export interface TaskChecklist {
  taskId: string;
  steps: { label: string; done: boolean }[];
  updatedAt: string;
}

export interface PerformanceCell {
  day: number;
  hour: number;
  intensity: number;
}

export interface CurrentOrder {
  id: string;
  items: CartItemType[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  paymentMethod: string;
  deliveryAddress: string;
  fulfillmentMode?: 'pickup' | 'delivery';
  fulfillments?: Record<string, string>;
  dietaryAcknowledged?: boolean;
  createdAt: string;
}

export type OrderLifecycleStatus =
  | 'pending'
  | 'processing'
  | 'in_transit'
  | 'out_for_delivery'
  | 'completed'
  | 'canceled'
  | 'disputed';

export interface OrderHistoryEntry {
  id: string;
  mode: Mode;
  title: string;
  amount: string;
  date: string;
  provider: string;
  status: OrderLifecycleStatus;
  eta?: string;
  stageSeconds?: number;
  rating?: number;
  review?: string;
  placedAt: string;
  fulfillmentMode?: 'pickup' | 'delivery';
  eatStage?: EatStage;
  hotBagVerified?: boolean;
  dietaryAcknowledged?: boolean;
  refundAmount?: number;
  refundReason?: string;
  prepDelayed?: boolean;
  eventIds?: string[];
}

export function errandStatusToOrderStatus(status: TaskStatus): OrderLifecycleStatus {
  switch (status) {
    case 'posted':
      return 'pending';
    case 'accepted':
      return 'processing';
    case 'en_route':
      return 'in_transit';
    case 'checked_in':
    case 'in_progress':
      return 'out_for_delivery';
    case 'completed':
      return 'completed';
    case 'cancelled':
      return 'canceled';
  }
}

export function rideStatusToOrderStatus(status: RideStatus): OrderLifecycleStatus {
  switch (status) {
    case 'idle':
    case 'searching':
    case 'bidding':
      return 'pending';
    case 'accepted':
    case 'payment_escrow_held':
      return 'processing';
    case 'en_route':
      return 'in_transit';
    case 'arrived':
    case 'qr_handoff_verifying':
    case 'in_progress':
      return 'out_for_delivery';
    case 'completed':
      return 'completed';
    case 'canceled':
      return 'canceled';
  }
}

export function parcelStatusToOrderStatus(status: ShipmentStatus): OrderLifecycleStatus {
  switch (status) {
    case 'booking':
      return 'pending';
    case 'transit':
      return 'in_transit';
    case 'delivered':
      return 'completed';
  }
}

export interface AttendanceEntry {
  id: string;
  workerId: string;
  workerName: string;
  date: string;
  clockInAt: string;
  clockOutAt?: string;
  hours?: number;
}

export type ChatThreadMode = 'ride' | 'shop' | 'eat' | 'errands' | 'person';

export interface ChatThreadItem {
  id: string;
  name: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  mode: ChatThreadMode;
  orderId?: string;
  rideId?: string;
  live?: boolean;
}

export interface ChatMessageItem {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  read: boolean;
}

export type RideStatus =
  | 'idle'
  | 'searching'
  | 'bidding'
  | 'accepted'
  | 'payment_escrow_held'
  | 'en_route'
  | 'arrived'
  | 'qr_handoff_verifying'
  | 'in_progress'
  | 'completed'
  | 'canceled';

export interface RidePreferences {
  wheelchair: boolean;
  childSeat: boolean;
  quietRide: boolean;
}

export interface SavedPlace {
  id: string;
  label: string;
  address: string;
  icon: 'home' | 'briefcase' | 'star' | 'location';
}

export interface ParcelDelivery {
  recipientName: string;
  recipientPhone: string;
  notes: string;
}

export interface ActiveRide {
  id: string;
  status: RideStatus;
  vehicleId: string;
  pickup: string;
  dropoff: string;
  stops: string[];
  fare: { usd: number; zig: number };
  driver: {
    name: string;
    initials: string;
    rating: number;
    rides: number;
    vehicle: string;
    plate: string;
    phone: string;
  } | null;
  etaSeconds: number;
  distanceKm: number;
  createdAt: string;
  cancelledAt?: string;
  completedAt?: string;
  favorite: boolean;
  preferences: RidePreferences;
  scheduledFor?: string;
  parcel?: ParcelDelivery;
  insurance: boolean;
  billingType: 'wallet' | 'personal' | 'corporate';
  trafficLevel: 'light' | 'moderate' | 'heavy';
  altRoutes: { label: string; distance: number; duration: number }[];
  budgetUsd?: number;
  acceptedBidUsd?: number;
  escrowRef?: string;
  escrowStatus?: EscrowStatus;
  qrToken?: string;
  qrExpiresAt?: string;
}

export interface SavedRoute {
  id: string;
  label: string;
  pickup: string;
  dropoff: string;
  vehicleId: string;
  preferences: RidePreferences;
  useCount: number;
}

export interface RideReceipt {
  rideId: string;
  baseFare: number;
  distanceCharge: number;
  timeCharge: number;
  tolls: number;
  insurance: number;
  tip: number;
  promo: number;
  surge: number;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  billingType: 'wallet' | 'personal' | 'corporate';
}

export interface RideDispute {
  id: string;
  rideId: string;
  reason: string;
  category: string;
  description: string;
  status: 'pending' | 'reviewing' | 'resolved';
  createdAt: string;
}

export interface GroupRidePassenger {
  id: string;
  name: string;
  phone: string;
  pickup: string;
  status: 'pending' | 'picked_up' | 'dropped_off';
}

export interface RideAnalytics {
  totalRides: number;
  totalSpent: number;
  avgFare: number;
  avgRating: number;
  favoriteRoute: string;
  co2Saved: number;
  badges: string[];
}

export type ErrandsStatus =
  'posted' | 'accepted' | 'en_route' | 'checked_in' | 'in_progress' | 'completed' | 'cancelled';

export interface RideHistoryEntry {
  id: string;
  route: string;
  pickup: string;
  dropoff: string;
  date: string;
  amount: { usd: number; zig: number };
  status: 'completed' | 'canceled' | 'disputed';
  driver: string | null;
  driverVehicle?: string;
  driverPlate?: string;
  driverRating?: number;
  driverRides?: number;
  driverPhone?: string;
  duration: number;
  distance: number;
}

export interface RideRequest {
  id: string;
  rider: string;
  riderRating: number;
  pickup: string;
  dropoff: string;
  distanceKm: number;
  etaSeconds: number;
  fareUsd: number;
  createdAt: string;
}

interface AppContextType {
  user: User;
  switchRole: (role: UserRole) => void;
  signOut: () => void;
  activeMode: Mode;
  setActiveMode: (mode: Mode) => void;
  cart: CartItemType[];
  addToCart: (item: CartItemType) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, variant: string | undefined, newQty: number) => void;
  decrementQuantity: (id: string, variant: string | undefined) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotalUsd: number;
  cartReservation: CartReservation | null;
  reservationMinutesLeft: number;
  holdCartReservation: () => void;
  releaseCartReservation: () => void;
  bundleSuggestions: BundleSuggestion[];
  applyBundleToCart: (suggestion: BundleSuggestion) => void;
  groupBuy: GroupBuyState;
  startGroupBuy: (participants: number) => void;
  endGroupBuy: () => void;
  groupBuyTotalUsd: number;
  groupBuySavingsUsd: number;
  splitOrderPayment: (orderId: string, splits: BillSplitEntry[]) => boolean;
  dispatchLog: DispatchResult[];
  hotSwapLog: HotSwapLog[];
  dispatchForRequest: (requestId: string, mode: Mode, excludeDriverId?: string) => DispatchResult;
  dispatchCandidates: (
    requestId: string,
    mode: Mode,
    excludeDriverId?: string
  ) => DispatchCandidate[];
  hotSwap: (orderId: string, mode: Mode, reason: string) => DispatchResult | null;
  breakdownForActiveRide: (reason: string) => DispatchResult | null;
  syncQueue: SyncEvent[];
  lastSyncAt: LastSyncMap;
  enqueueSync: (kind: string, tier: SyncTier, entity?: string) => void;
  flushSyncTier: (tier: SyncTier) => void;
  recalculateEta: (orderId: string, mode: Mode) => number;
  reportDriverProximity: (distanceM: number) => void;
  geofence: GeofenceState;
  goodwillCredits: GoodwillCredit[];
  autoCompensateDelay: (orderId: string, mode: Mode, delayMinutes: number) => number;
  sosAlerts: SosAlert[];
  triggerSos: (scope: string, context: string) => SosAlert;
  resolveSos: (id: string) => void;
  avoidedRoads: string[];
  toggleAvoidRoad: (road: string) => void;
  // Real-time event feed (WebSocket-flavored) + stock ledger
  rtEvents: RtEvent[];
  stocks: StockItem[];
  publishRtEvent: (event: Omit<RtEvent, 'id' | 'at'>) => void;
  restockItem: (id: string, qty: number) => void;
  pickQueue: PickTask[];
  pickBatches: PickBatch[];
  completePickTask: (taskId: string) => void;
  completePickBatch: (batchId: string) => void;
  taskChecklists: Record<string, TaskChecklist>;
  toggleChecklistStep: (taskId: string, index: number) => void;
  guardianMode: { active: boolean; contact: string };
  toggleGuardianMode: () => void;
  performanceGrid: PerformanceCell[];
  bumpWorkerActivity: (hour: number) => void;
  notifications: number;
  currentOrder: CurrentOrder | null;
  placeOrder: (order: Omit<CurrentOrder, 'id' | 'createdAt'>) => string;
  clearOrder: () => void;
  walletBalance: { usd: number; zig: number };
  addToWallet: (amount: { usd: number; zig: number }) => void;
  deductFromWallet: (amount: { usd: number; zig: number }) => boolean;
  orderEscrows: Record<string, EscrowTransaction>;
  createOrderEscrow: (
    orderId: string,
    mode: string,
    payee: { payeeId: string; payeeName: string; role: string; amount: number },
    totalAmountUsd: number
  ) => EscrowTransaction | null;
  releaseOrderEscrow: (orderId: string) => boolean;
  refundOrderEscrow: (orderId: string, percent?: number, reason?: string) => number;
  activeRide: ActiveRide | null;
  setActiveRide: (ride: ActiveRide | null) => void;
  updateRideStatus: (status: RideStatus) => void;
  clearActiveRide: () => void;
  toggleRideFavorite: () => void;
  rideEscrows: Record<string, EscrowTransaction>;
  createRideEscrow: (
    payee: { payeeId: string; payeeName: string; role: string; amount: number },
    totalAmountUsd?: number
  ) => EscrowTransaction | null;
  releaseRideEscrow: () => boolean;
  rideRequests: RideRequest[];
  acceptRideRequest: (requestId: string) => string | null;
  declineRideRequest: (requestId: string) => void;
  rideHistory: RideHistoryEntry[];
  addRideToHistory: (entry: RideHistoryEntry) => void;
  savedPlaces: SavedPlace[];
  addSavedPlace: (place: SavedPlace) => void;
  removeSavedPlace: (id: string) => void;
  ridePreferences: RidePreferences;
  setRidePreferences: (prefs: RidePreferences) => void;
  quickRebook: RideHistoryEntry[];
  addQuickRebook: (entry: RideHistoryEntry) => void;
  savedRoutes: SavedRoute[];
  addSavedRoute: (route: SavedRoute) => void;
  removeSavedRoute: (id: string) => void;
  rideDisputes: RideDispute[];
  addRideDispute: (dispute: RideDispute) => void;
  rideAnalytics: RideAnalytics;
  lastReceipt: RideReceipt | null;
  setLastReceipt: (receipt: RideReceipt) => void;
  // Errands state
  errandsTasks: import('../types').ErrandTask[];
  addErrandsTask: (task: import('../types').ErrandTask) => void;
  updateErrandsTask: (id: string, updates: Partial<import('../types').ErrandTask>) => void;
  cancelErrandsTask: (id: string) => void;
  completeErrandsTask: (id: string) => void;
  rateErrandsTask: (id: string, rating: number, review: string) => void;
  errandsHistory: import('../types').ErrandsHistoryEntry[];
  favoriteTaskers: string[];
  toggleFavoriteTasker: (taskerId: string) => void;
  errandsChatMessages: import('../types').ErrandsChatMessage[];
  sendErrandsMessage: (taskId: string, senderId: string, senderName: string, text: string) => void;
  getErrandsTask: (id: string) => import('../types').ErrandTask | undefined;
  acceptErrandsTask: (
    taskId: string,
    taskerId: string,
    taskerName?: string,
    taskerRating?: number
  ) => void;
  declineErrandsTask: (taskId: string) => void;
  // Parcel state
  parcelShipments: Shipment[];
  addParcelShipment: (
    input: Omit<Shipment, 'id' | 'status' | 'estimatedDate'> & { estimatedDate?: string }
  ) => Shipment;
  updateParcelShipment: (id: string, updates: Partial<Shipment>) => void;
  completeParcelShipment: (id: string) => void;
  cancelParcelShipment: (id: string) => void;
  // Order lifecycle
  orderHistory: OrderHistoryEntry[];
  updateOrderStatus: (id: string, status: OrderLifecycleStatus) => void;
  cancelOrder: (id: string) => void;
  disputeOrder: (id: string) => void;
  rateOrder: (id: string, rating: number, review?: string) => void;
  // Eat lifecycle (PRD §9, §15)
  eatEventLog: EatOrderEvent[];
  updateEatStage: (id: string, stage: EatStage) => void;
  setHotBagVerified: (id: string, verified: boolean) => void;
  acknowledgeDietary: (id: string, acknowledged: boolean) => void;
  reportDietaryViolation: (id: string) => void;
  markPrepDelayed: (id: string, delayed: boolean) => void;
  flashDeals: EatFlashDeal[];
  toggleFlashDeal: (id: string) => void;
  // Menu (merchant / restaurant dashboard)
  menuItems: MenuItem[];
  toggleMenuItemAvailability: (id: string) => void;
  // Fleet & workers dashboard
  fleetWorkers: FleetWorker[];
  addFleetWorker: (worker: Omit<FleetWorker, 'id'>) => void;
  fleetVehicles: FleetVehicle[];
  fleetAttendance: FleetAttendance[];
  // Driver growth dashboard
  driverProfile: DriverProfile;
  driverChallenges: Challenge[];
  claimDriverChallenge: (challengeId: string) => { xp: number; cash: number } | null;
  advanceDriverChallenge: (challengeId: string, increment: number) => void;
  // Owner wallet & payroll (settlement pipeline)
  ownerWallet: OwnerWallet;
  workerPayroll: WorkerPayrollEntry[];
  settleToOwnerWallet: (amountUsd: number) => void;
  payWorker: (entryId: string) => void;
  payAllWorkers: () => void;
  // Support dashboard
  supportTickets: SupportTicket[];
  supportAgents: SupportAgent[];
  supportCsat: number;
  updateSupportTicket: (ticketId: string, patch: Partial<SupportTicket>) => void;
  // UCP dashboard
  ucpMerchants: UCPMerchant[];
  ucpSyncErrors: UCPSyncError[];
  ucpGmvUsd: number;
  lastUcpSyncAt: string | null;
  runUcpSync: () => void;
  updateUcpMerchant: (merchantId: string, patch: Partial<UCPMerchant>) => void;
  // White-label config
  whiteLabelConfig: WhiteLabelConfig;
  setWhiteLabelConfig: React.Dispatch<React.SetStateAction<WhiteLabelConfig>>;
  // Chat
  chatThreads: ChatThreadItem[];
  chatMessages: ChatMessageItem[];
  sendChatMessage: (threadId: string, text: string) => void;
  markThreadRead: (threadId: string) => void;
  pushChatReply: (threadId: string, text: string) => void;
  // Cravings list (BiteSight)
  cravingsList: CravingsList[];
  addToCravings: (item: CravingsList) => void;
  removeFromCravings: (id: string) => void;
  toggleCraving: (item: CravingsList) => void;
  // UI Trinity event bus
  emit: (event: TrinityEvent) => void;
  subscribe: (eventType: TrinityEventType, handler: (event: TrinityEvent) => void) => () => void;
  masterOrders: MasterOrder[];
  addMasterOrder: (order: MasterOrder) => void;
  updateMasterOrderLeg: (masterId: string, legId: string, updates: Partial<MasterOrderLeg>) => void;
  // Driver Safety & Compliance state
  driverVerification: DriverVerification | null;
  sobrietyChecks: SobrietyCheck[];
  sobrietyDeclaration: SobrietyDeclaration | null;
  isDriverBlocked: () => boolean;
  getDriverBlockInfo: () => { blocked: boolean; reason?: string; blockedUntil?: string };
  initiateSobrietyCheck: (triggeredBy: SobrietyTrigger) => SobrietyCheck;
  completeSobrietyCheck: (checkId: string, reactionTimeMs: number) => void;
  recordSobrietyDeclaration: () => void;
  reportDriverForIntoxication: (
    driverId: string,
    driverName: string,
    reporterName: string,
    reason?: string
  ) => void;
  clearDriverBlock: () => void;
  penalizeDriverPermanently: () => void;
  resetSobrietyState: () => void;
  // PRD v84.0.0
  subAccounts: SubAccount[];
  subAccountTransactions: SubAccountTransaction[];
  triggerLogs: TriggerLog[];
  deletionRequests: AccountDeletionRequest[];
  deletionLogs: DeletionLog[];
  activeVibe: ScreenVibe;
  receiptPersonalization: ReceiptPersonalization | null;
  shifts: Shift[];
  attendance: AttendanceEntry[];
  driverAvailability: DriverAvailabilityWindow[];
  taskerAvailability: TaskerAvailability[];
  giftCards: GiftCard[];
  loyaltyAccount: LoyaltyAccount;
  waitlist: WaitlistEntry[];
  inventoryReservations: InventoryReservation[];
  orderMergeOffers: OrderMergeOffer[];
  servicePackages: ServicePackage[];
  subscriptionOrders: SubscriptionOrder[];
  priceAlerts: PriceAlert[];
  memoryLane: MemoryLaneEntry[];
  surpriseMoments: SurpriseMoment[];
  moodState: MoodState | null;
  providerTimeOff: ProviderTimeOff[];
  workerOffboardings: WorkerOffboarding[];
  driverVehicles: DriverVehicle[];
  taskDependencies: TaskDependency[];
  soundSettings: SoundSettings;
  hapticSettings: HapticSettings;
  avatarCustomization: AvatarCustomization | null;
  addSubAccount: (sub: SubAccount) => void;
  updateSubAccount: (id: string, updates: Partial<SubAccount>) => void;
  addSubAccountTransaction: (txn: SubAccountTransaction) => void;
  fireTrigger: (event: TriggerEvent, details: Record<string, any>) => TriggerLog;
  requestAccountDeletion: (
    userId: string,
    reason: string,
    feedback?: string
  ) => AccountDeletionRequest;
  setVibe: (vibe: ScreenVibe) => void;
  setReceiptPersonalizationConfig: (config: ReceiptPersonalization) => void;
  addShift: (shift: Shift) => void;
  updateShift: (id: string, updates: Partial<Shift>) => void;
  clockIn: (workerId?: string, workerName?: string) => void;
  clockOut: (workerId?: string) => void;
  addDriverAvailability: (avail: DriverAvailabilityWindow) => void;
  addTaskerAvailability: (avail: TaskerAvailability) => void;
  addGiftCard: (card: GiftCard) => void;
  redeemGiftCardByCode: (code: string) => void;
  addLoyaltyPoints: (points: number) => void;
  joinWaitlistForProduct: (productId: string, variant?: string) => WaitlistEntry;
  addInventoryReservation: (
    productId: string,
    quantity: number,
    minutes?: number
  ) => InventoryReservation;
  addOrderMergeOffer: (offer: OrderMergeOffer) => void;
  acceptOrderMerge: (offerId: string) => void;
  addServicePackage: (pkg: ServicePackage) => void;
  addSubscriptionOrder: (sub: SubscriptionOrder) => void;
  addPriceAlert: (alert: PriceAlert) => void;
  addMemoryLaneEntry: (entry: MemoryLaneEntry) => void;
  addSurpriseMoment: (moment: SurpriseMoment) => void;
  setMood: (mood: UserMood, source: MoodState['source']) => void;
  addProviderTimeOff: (timeOff: ProviderTimeOff) => void;
  addWorkerOffboarding: (offboarding: WorkerOffboarding) => void;
  completeOffboarding: (id: string, finalPayoutUsd: number) => void;
  addDriverVehicle: (vehicle: DriverVehicle) => void;
  switchActiveVehicle: (vehicleId: string) => void;
  setDefaultVehicleForTime: (
    vehicleId: string,
    timeOfDay?: DriverVehicle['defaultTimeOfDay']
  ) => void;
  addTaskDependency: (dep: TaskDependency) => void;
  updateTaskDependencyStatus: (id: string, status: TaskDependency['status']) => void;
  updateSoundSettings: (settings: Partial<SoundSettings>) => void;
  updateHapticSettings: (settings: Partial<HapticSettings>) => void;
  setAvatar: (avatar: AvatarCustomization) => void;
}

export type TrinityEventType =
  'order:placed' | 'order:status' | 'map:location' | 'chat:message' | 'mode:switch' | 'kyc:upgrade';

export interface TrinityEvent {
  type: TrinityEventType;
  payload: Record<string, any>;
  timestamp: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function generateOrderId(): string {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `TDS-${num}`;
}

const INITIAL_HISTORY: RideHistoryEntry[] = [
  {
    id: 'RIDE-4829',
    route: 'Home → CBD',
    pickup: '123 Main St, Harare',
    dropoff: '456 High St, Harare',
    date: 'Jul 20, 2026',
    amount: { usd: 8.5, zig: 306 },
    status: 'completed',
    driver: 'Tinashe M.',
    driverVehicle: 'Toyota Corolla',
    driverPlate: 'ABC 1234',
    driverRating: 4.8,
    driverRides: 245,
    driverPhone: '0772 123 456',
    duration: 18,
    distance: 8.7,
  },
  {
    id: 'RIDE-4828',
    route: 'CBD → Home',
    pickup: '456 High St, Harare',
    dropoff: '123 Main St, Harare',
    date: 'Jul 19, 2026',
    amount: { usd: 9.0, zig: 324 },
    status: 'completed',
    driver: 'Tendai R.',
    driverVehicle: 'Honda Fit',
    driverPlate: 'ABC 5678',
    driverRating: 4.6,
    driverRides: 189,
    driverPhone: '0773 456 789',
    duration: 22,
    distance: 11.3,
  },
  {
    id: 'RIDE-4827',
    route: 'Airport → Hotel',
    pickup: 'Robert Mugabe Intl Airport',
    dropoff: 'Meikles Hotel',
    date: 'Jul 18, 2026',
    amount: { usd: 15.0, zig: 540 },
    status: 'completed',
    driver: 'Farai M.',
    driverVehicle: 'Toyota Rumion',
    driverPlate: 'DEF 1122',
    driverRating: 4.9,
    driverRides: 512,
    driverPhone: '0774 112 233',
    duration: 35,
    distance: 22.1,
  },
  {
    id: 'RIDE-4826',
    route: 'Mall → Office',
    pickup: 'Eastgate Mall',
    dropoff: '123 Main St, Harare',
    date: 'Jul 17, 2026',
    amount: { usd: 6.5, zig: 234 },
    status: 'canceled',
    driver: null,
    duration: 0,
    distance: 0,
  },
  {
    id: 'RIDE-4825',
    route: 'Home → Gym',
    pickup: '123 Main St, Harare',
    dropoff: 'Borrowdale Racecourse',
    date: 'Jul 15, 2026',
    amount: { usd: 4.0, zig: 144 },
    status: 'completed',
    driver: 'Chipo N.',
    driverVehicle: 'Toyota Vitz',
    driverPlate: 'GHI 9988',
    driverRating: 4.7,
    driverRides: 96,
    driverPhone: '0775 998 877',
    duration: 12,
    distance: 5.2,
  },
  {
    id: 'RIDE-4824',
    route: 'CBD → Borrowdale',
    pickup: '456 High St, Harare',
    dropoff: 'Borrowdale Village',
    date: 'Jul 14, 2026',
    amount: { usd: 7.5, zig: 270 },
    status: 'disputed',
    driver: 'Farai M.',
    driverVehicle: 'Toyota Rumion',
    driverPlate: 'DEF 1122',
    driverRating: 4.9,
    driverRides: 512,
    driverPhone: '0774 112 233',
    duration: 20,
    distance: 9.8,
  },
];

const DRIVER_IDENTITY = {
  name: 'Tinashe M.',
  initials: 'TM',
  rating: 4.9,
  rides: 234,
  vehicle: '2024 Mercedes C-Class',
  plate: 'ABC 1234',
  phone: '+263 771 234 567',
};

const SEED_DRIVER_PROFILE: DriverProfile = {
  driverId: 'usr_driver_01',
  name: DRIVER_IDENTITY.name,
  tier: 'silver',
  xp: 780,
  xpToNextTier: 720,
  totalRides: DRIVER_IDENTITY.rides,
  totalEarnings: 4850,
  rating: DRIVER_IDENTITY.rating,
  streakDays: 5,
  badges: [
    {
      badgeId: 'b1',
      type: 'milestone',
      name: '100 Rides',
      description: 'Completed 100 rides',
      icon: 'trophy',
      unlockedAt: 'Jan 2026',
      xpReward: 100,
    },
    {
      badgeId: 'b2',
      type: 'quality',
      name: 'Perfect 5.0',
      description: 'Maintained 5.0 rating for 50 rides',
      icon: 'star',
      unlockedAt: 'Mar 2026',
      xpReward: 150,
    },
  ],
  joinedAt: 'Jan 2025',
  completedChallenges: 12,
  referralCount: 3,
};

const DISPATCHABLE_DRIVERS = [
  {
    id: 'drv_001',
    name: 'Tinashe M.',
    rating: 4.8,
    vehicle: 'Toyota Corolla',
    lat: -17.825,
    lng: 31.033,
    available: true,
    totalRides: 245,
    responseTimeMin: 3,
  },
  {
    id: 'drv_002',
    name: 'Tendai R.',
    rating: 4.6,
    vehicle: 'Honda Fit',
    lat: -17.845,
    lng: 31.052,
    available: true,
    totalRides: 180,
    responseTimeMin: 4,
  },
  {
    id: 'drv_003',
    name: 'Blessing K.',
    rating: 4.9,
    vehicle: 'Toyota Prado',
    lat: -17.81,
    lng: 31.01,
    available: true,
    totalRides: 312,
    responseTimeMin: 2,
  },
  {
    id: 'drv_004',
    name: 'Farai N.',
    rating: 4.4,
    vehicle: 'Nissan NP300',
    lat: -17.83,
    lng: 31.045,
    available: false,
    totalRides: 120,
    responseTimeMin: 6,
  },
  {
    id: 'drv_005',
    name: 'Rutendo K.',
    rating: 4.7,
    vehicle: 'Ford Ranger',
    lat: -17.86,
    lng: 31.03,
    available: true,
    totalRides: 198,
    responseTimeMin: 3,
  },
] as const;

const INITIAL_RIDE_REQUESTS: RideRequest[] = [
  {
    id: 'RIDE-501',
    rider: 'Chiedza N.',
    riderRating: 4.8,
    pickup: 'Eastgate Mall',
    dropoff: 'Harare Gardens',
    distanceKm: 4.2,
    etaSeconds: 900,
    fareUsd: 8.5,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'RIDE-502',
    rider: 'Tendai K.',
    riderRating: 4.5,
    pickup: 'Borrowdale SPA',
    dropoff: 'City Centre',
    distanceKm: 6.1,
    etaSeconds: 1320,
    fareUsd: 12.0,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'RIDE-503',
    rider: 'Rudo M.',
    riderRating: 4.9,
    pickup: 'Avondale Shops',
    dropoff: 'Msasa Park',
    distanceKm: 3.8,
    etaSeconds: 780,
    fareUsd: 7.0,
    createdAt: new Date().toISOString(),
  },
];

const INITIAL_SAVED_PLACES: SavedPlace[] = [
  { id: 'home', label: 'Home', address: '123 Main St, Harare', icon: 'home' },
  { id: 'work', label: 'Work', address: '456 High St, Harare', icon: 'briefcase' },
];

const INITIAL_RIDE_PREFS: RidePreferences = {
  wheelchair: false,
  childSeat: false,
  quietRide: false,
};

const INITIAL_SAVED_ROUTES: SavedRoute[] = [
  {
    id: 'sr1',
    label: 'Daily Commute',
    pickup: '123 Main St, Harare',
    dropoff: '456 High St, Harare',
    vehicleId: 'sedan',
    preferences: { wheelchair: false, childSeat: false, quietRide: true },
    useCount: 24,
  },
  {
    id: 'sr2',
    label: 'Airport Run',
    pickup: '123 Main St, Harare',
    dropoff: 'Robert Mugabe Intl Airport',
    vehicleId: 'xl',
    preferences: { wheelchair: false, childSeat: false, quietRide: false },
    useCount: 8,
  },
  {
    id: 'sr3',
    label: 'Gym Trip',
    pickup: '123 Main St, Harare',
    dropoff: 'Borrowdale Racecourse',
    vehicleId: 'bike',
    preferences: { wheelchair: false, childSeat: false, quietRide: false },
    useCount: 12,
  },
];

const INITIAL_ANALYTICS: RideAnalytics = {
  totalRides: 47,
  totalSpent: 312.5,
  avgFare: 6.65,
  avgRating: 4.7,
  favoriteRoute: 'Home → CBD',
  co2Saved: 18.4,
  badges: ['First Ride', '10 Rides', '25 Rides', 'Weekend Warrior'],
};

const CANCEL_REASONS = [
  'Found another ride',
  'Changed my mind',
  'Driver taking too long',
  'Wrong address',
  'Emergency',
  'Other',
];
const FEEDBACK_CATEGORIES = [
  'Great driving',
  'Clean car',
  'Friendly',
  'Good music',
  'Safe driving',
  'Rude behavior',
  'Bad driving',
  'Dirty car',
  'Wrong route',
  'Other',
];

export { CANCEL_REASONS, FEEDBACK_CATEGORIES };

const INITIAL_ERRANDS_TASKS: ErrandTask[] = [
  {
    id: 'TASK-001',
    serviceId: 'house_cleaning',
    serviceName: 'House Cleaning',
    category: 'Cleaning',
    title: 'Deep house cleaning',
    description: '3-bedroom house needs deep cleaning including kitchen and bathrooms',
    formValues: { bedrooms: 3, bathrooms: 2, deepClean: true },
    addOns: [
      { name: 'Inside Fridge', price: 5 },
      { name: 'Oven Cleaning', price: 8 },
    ],
    schedule: 'Tomorrow',
    time: '9:00 AM',
    duration: 4,
    location: '123 Main St, Harare',
    budget: 35,
    estimate: 48,
    status: 'in_progress',
    taskerId: 'tsk_001',
    taskerName: 'Sarah T.',
    taskerRating: 4.9,
    taskerAvatar: 'ST',
    paymentMethod: 'ecocash',
    paidBySelf: true,
    createdAt: '2026-07-27T10:00:00Z',
    updatedAt: '2026-07-28T08:30:00Z',
  },
  {
    id: 'TASK-002',
    serviceId: 'courier',
    serviceName: 'Courier',
    category: 'Logistics',
    title: 'Document delivery to CBD',
    description: 'Urgent documents to be delivered to 456 High St',
    formValues: { packageType: 'documents', weight: 0.5 },
    addOns: [],
    schedule: 'Today',
    time: '2:00 PM',
    duration: 1,
    location: '78 Samora Machel Ave',
    budget: 8,
    estimate: 8,
    status: 'accepted',
    taskerId: 'tsk_002',
    taskerName: 'James K.',
    taskerRating: 4.7,
    taskerAvatar: 'JK',
    paymentMethod: 'wallet',
    paidBySelf: true,
    createdAt: '2026-07-28T06:00:00Z',
    updatedAt: '2026-07-28T07:00:00Z',
  },
  {
    id: 'TASK-003',
    serviceId: 'handyman',
    serviceName: 'Handyman',
    category: 'Trade',
    title: 'Fix leaking kitchen tap',
    description: 'Kitchen tap has been dripping for 2 days',
    formValues: { issue: 'leaking tap', urgency: 'high' },
    addOns: [{ name: 'Parts included', price: 12 }],
    schedule: 'Today',
    time: '11:00 AM',
    duration: 2,
    location: '456 High St, Harare',
    budget: 25,
    estimate: 37,
    status: 'en_route',
    taskerId: 'tsk_004',
    taskerName: 'Moses P.',
    taskerRating: 4.6,
    taskerAvatar: 'MP',
    paymentMethod: 'ecocash',
    paidBySelf: true,
    createdAt: '2026-07-28T05:30:00Z',
    updatedAt: '2026-07-28T08:00:00Z',
  },
  {
    id: 'TASK-004',
    serviceId: 'pet_sitting',
    serviceName: 'Pet Sitting',
    category: 'Care',
    title: 'Walk and feed my dog',
    description: 'Golden retriever, needs a 30-min walk and feeding',
    formValues: { petType: 'Dog', petSize: 'Large' },
    addOns: [],
    schedule: 'Today',
    time: '4:00 PM',
    duration: 1,
    location: 'Borrowdale Village',
    budget: 10,
    estimate: 10,
    status: 'posted',
    paymentMethod: 'wallet',
    paidBySelf: true,
    createdAt: '2026-07-28T07:00:00Z',
    updatedAt: '2026-07-28T07:00:00Z',
  },
  {
    id: 'TASK-005',
    serviceId: 'grocery_shopping',
    serviceName: 'Grocery Shopping',
    category: 'Shopping',
    title: 'Grocery shopping pickup',
    description: 'Pick up groceries from Pick n Pay Avondale',
    formValues: { store: 'Pick n Pay', items: 'Milk, bread, eggs, chicken, vegetables' },
    addOns: [{ name: 'Carry to door', price: 3 }],
    schedule: 'Tomorrow',
    time: '10:00 AM',
    duration: 2,
    location: 'Avondale Shopping Centre',
    budget: 15,
    estimate: 18,
    status: 'completed',
    taskerId: 'tsk_003',
    taskerName: 'Grace M.',
    taskerRating: 4.8,
    taskerAvatar: 'GM',
    paymentMethod: 'ecocash',
    paidBySelf: true,
    createdAt: '2026-07-26T09:00:00Z',
    updatedAt: '2026-07-27T11:00:00Z',
    completedAt: '2026-07-27T11:00:00Z',
  },
  {
    id: 'TASK-006',
    serviceId: 'plumbing',
    serviceName: 'Plumbing',
    category: 'Trade',
    title: 'Fix dripping bathroom tap',
    description: 'Bathroom tap has been dripping for a week',
    formValues: { issue: 'dripping tap', urgency: 'medium' },
    addOns: [],
    schedule: 'This Weekend',
    time: '2:00 PM',
    duration: 2,
    location: 'Highlands, Harare',
    budget: 20,
    estimate: 20,
    status: 'completed',
    taskerId: 'tsk_005',
    taskerName: 'Tendai N.',
    taskerRating: 4.9,
    taskerAvatar: 'TN',
    paymentMethod: 'wallet',
    paidBySelf: true,
    createdAt: '2026-07-24T14:00:00Z',
    updatedAt: '2026-07-26T16:00:00Z',
    completedAt: '2026-07-26T16:00:00Z',
    userRating: 5,
    userReview: 'Excellent work! Very professional.',
  },
];

const INITIAL_ERRANDS_HISTORY: ErrandsHistoryEntry[] = [
  {
    id: 'TASK-005',
    serviceName: 'Personal Shopping',
    category: 'Delivery',
    title: 'Grocery shopping pickup',
    location: 'Avondale Shopping Centre',
    date: 'Jul 27, 2026',
    amount: 18,
    status: 'completed',
    taskerName: 'Grace M.',
    taskerRating: 4.8,
    duration: 2,
    userRating: 4,
  },
  {
    id: 'TASK-006',
    serviceName: 'Tutoring',
    category: 'Care',
    title: 'Math tutoring for Form 4',
    location: 'Highlands, Harare',
    date: 'Jul 26, 2026',
    amount: 20,
    status: 'completed',
    taskerName: 'Tendai N.',
    taskerRating: 4.9,
    duration: 2,
    userRating: 5,
  },
  {
    id: 'TASK-007',
    serviceName: 'Cleaning',
    category: 'Home',
    title: 'Office cleaning',
    location: '456 High St, Harare',
    date: 'Jul 25, 2026',
    amount: 30,
    status: 'completed',
    taskerName: 'Sarah T.',
    taskerRating: 4.9,
    duration: 3,
  },
  {
    id: 'TASK-008',
    serviceName: 'Gardening',
    category: 'Home',
    title: 'Lawn mowing and trimming',
    location: 'Borrowdale',
    date: 'Jul 23, 2026',
    amount: 25,
    status: 'completed',
    taskerName: 'Farai K.',
    taskerRating: 4.5,
    duration: 2,
  },
  {
    id: 'TASK-009',
    serviceName: 'Delivery',
    category: 'Delivery',
    title: 'Furniture delivery',
    location: 'Eastgate Mall',
    date: 'Jul 22, 2026',
    amount: 15,
    status: 'cancelled',
    taskerName: 'James K.',
    taskerRating: 4.7,
    duration: 1,
  },
  {
    id: 'TASK-010',
    serviceName: 'Computer Repair',
    category: 'Technical',
    title: 'Laptop screen replacement',
    location: 'CBD',
    date: 'Jul 20, 2026',
    amount: 45,
    status: 'completed',
    taskerName: 'David S.',
    taskerRating: 4.8,
    duration: 4,
    userRating: 4,
    userReview: 'Fixed my laptop screen quickly. Good work.',
  },
];

const INITIAL_CHAT_MESSAGES: ErrandsChatMessage[] = [
  {
    id: 'MSG-001',
    taskId: 'TASK-001',
    senderId: 'user',
    senderName: 'You',
    text: 'Hi Sarah, could you please bring your own cleaning supplies?',
    timestamp: '2026-07-28T07:00:00Z',
    read: true,
  },
  {
    id: 'MSG-002',
    taskId: 'TASK-001',
    senderId: 'tsk_001',
    senderName: 'Sarah T.',
    text: "Of course! I have all eco-friendly supplies. I'll be there at 9 AM sharp.",
    timestamp: '2026-07-28T07:05:00Z',
    read: true,
  },
  {
    id: 'MSG-003',
    taskId: 'TASK-001',
    senderId: 'user',
    senderName: 'You',
    text: 'Perfect, thank you! The spare key is under the mat.',
    timestamp: '2026-07-28T07:10:00Z',
    read: true,
  },
  {
    id: 'MSG-004',
    taskId: 'TASK-003',
    senderId: 'tsk_004',
    senderName: 'Moses P.',
    text: "I'm on my way! Should arrive in about 15 minutes.",
    timestamp: '2026-07-28T07:45:00Z',
    read: true,
  },
  {
    id: 'MSG-005',
    taskId: 'TASK-003',
    senderId: 'user',
    senderName: 'You',
    text: 'Great, the tap is in the kitchen next to the window.',
    timestamp: '2026-07-28T07:48:00Z',
    read: false,
  },
];

export const ACTIVE_ORDER_STATUSES: OrderLifecycleStatus[] = [
  'pending',
  'processing',
  'in_transit',
  'out_for_delivery',
];

export const ORDER_STAGE_LABEL: Record<OrderLifecycleStatus, string> = {
  pending: 'Finding provider…',
  processing: 'Preparing order…',
  in_transit: 'Out for pickup…',
  out_for_delivery: 'Arriving shortly…',
  completed: 'Delivered',
  canceled: 'Canceled',
  disputed: 'Disputed',
};

export function stageDurationFor(status: OrderLifecycleStatus): number | undefined {
  switch (status) {
    case 'pending':
      return 12;
    case 'processing':
      return 15;
    case 'in_transit':
      return 15;
    case 'out_for_delivery':
      return 18;
    default:
      return undefined;
  }
}

export function nextOrderStatus(status: OrderLifecycleStatus): OrderLifecycleStatus | null {
  switch (status) {
    case 'pending':
      return 'processing';
    case 'processing':
      return 'in_transit';
    case 'in_transit':
      return 'out_for_delivery';
    case 'out_for_delivery':
      return 'completed';
    default:
      return null;
  }
}

const INITIAL_ORDER_HISTORY: OrderHistoryEntry[] = [
  {
    id: 'ORD-2001',
    mode: 'eat',
    title: 'Chicken Inn',
    amount: '$27.00',
    date: 'Jul 18, 2026',
    provider: 'Driver: Tendai R.',
    status: 'out_for_delivery',
    eta: ORDER_STAGE_LABEL.out_for_delivery,
    stageSeconds: 8,
    placedAt: '2026-07-28T07:40:00Z',
  },
  {
    id: 'ORD-4829',
    mode: 'ride',
    title: 'Home to CBD',
    amount: '$8.50',
    date: 'Jul 20, 2026',
    provider: 'Driver: Tinashe M.',
    status: 'completed',
    placedAt: '2026-07-20T08:00:00Z',
  },
  {
    id: 'ORD-1001',
    mode: 'shop',
    title: 'OK Zimbabwe Groceries',
    amount: '$45.00',
    date: 'Jul 19, 2026',
    provider: 'Worker: Tinashe M. (assisted)',
    status: 'completed',
    placedAt: '2026-07-19T10:00:00Z',
  },
  {
    id: 'ORD-3001',
    mode: 'errands',
    title: 'House Cleaning',
    amount: '$25.00',
    date: 'Jul 18, 2026',
    provider: 'Tasker: Sarah T.',
    status: 'completed',
    placedAt: '2026-07-18T09:00:00Z',
  },
  {
    id: 'ORD-5001',
    mode: 'ride',
    title: 'CBD to Borrowdale',
    amount: '$7.50',
    date: 'Jul 17, 2026',
    provider: 'Driver: Farai M.',
    status: 'completed',
    placedAt: '2026-07-17T12:00:00Z',
  },
  {
    id: 'ORD-6001',
    mode: 'eat',
    title: "Galito's Order",
    amount: '$18.00',
    date: 'Jul 16, 2026',
    provider: "Restaurant: Galito's",
    status: 'canceled',
    placedAt: '2026-07-16T13:00:00Z',
  },
  {
    id: 'ORD-7001',
    mode: 'shop',
    title: 'Electrosales — Bluetooth Speaker',
    amount: '$34.99',
    date: 'Jul 15, 2026',
    provider: 'Shop: Electrosales',
    status: 'completed',
    placedAt: '2026-07-15T11:00:00Z',
  },
];

export type FleetWorkerStatus = 'available' | 'on_task' | 'offline' | 'suspended';
export type FleetWorkerRole = 'driver' | 'tasker' | 'shop_hand' | 'both';

export interface FleetWorker {
  id: string;
  name: string;
  role: FleetWorkerRole;
  status: FleetWorkerStatus;
  rating: number;
  totalTasks: number;
  earnings: number;
  joinedAt: string;
  phone: string;
  vehicleAssigned: string | null;
}

export type FleetVehicleStatus = 'active' | 'maintenance' | 'idle';

export interface FleetVehicle {
  id: string;
  type: string;
  plate: string;
  driver: string | null;
  status: FleetVehicleStatus;
  lastService: string;
}

export interface FleetAttendance {
  id: string;
  name: string;
  today: 'online' | 'on_task' | 'offline';
  thisWeek: number;
  thisMonth: number;
  lateDays: number;
}

const INITIAL_FLEET_WORKERS: FleetWorker[] = [
  {
    id: 'w-001',
    name: 'Tinashe M.',
    role: 'driver',
    status: 'available',
    rating: 4.8,
    totalTasks: 340,
    earnings: 4850,
    joinedAt: 'Jan 2025',
    phone: '+263 77 123 4567',
    vehicleAssigned: 'DEF 5678',
  },
  {
    id: 'w-002',
    name: 'Sarah C.',
    role: 'tasker',
    status: 'on_task',
    rating: 4.9,
    totalTasks: 210,
    earnings: 3200,
    joinedAt: 'Mar 2025',
    phone: '+263 78 234 5678',
    vehicleAssigned: null,
  },
  {
    id: 'w-003',
    name: 'Blessing N.',
    role: 'driver',
    status: 'offline',
    rating: 4.7,
    totalTasks: 180,
    earnings: 2100,
    joinedAt: 'Jun 2025',
    phone: '+263 71 345 6789',
    vehicleAssigned: 'ABC 1234',
  },
  {
    id: 'w-004',
    name: 'Rutendo K.',
    role: 'both',
    status: 'available',
    rating: 4.9,
    totalTasks: 420,
    earnings: 6200,
    joinedAt: 'Nov 2024',
    phone: '+263 77 456 7890',
    vehicleAssigned: 'XYZ 9012',
  },
  {
    id: 'w-005',
    name: 'Tanaka G.',
    role: 'shop_hand',
    status: 'available',
    rating: 4.6,
    totalTasks: 95,
    earnings: 1200,
    joinedAt: 'Feb 2026',
    phone: '+263 78 567 8901',
    vehicleAssigned: null,
  },
  {
    id: 'w-006',
    name: 'Farai N.',
    role: 'driver',
    status: 'suspended',
    rating: 4.2,
    totalTasks: 60,
    earnings: 800,
    joinedAt: 'Apr 2025',
    phone: '+263 71 678 9012',
    vehicleAssigned: 'JKL 3456',
  },
];

export type WorkerPayrollStatus = 'pending' | 'paid';

export interface WorkerPayrollEntry {
  id: string;
  workerId: string;
  workerName: string;
  role: string;
  amountUsd: number;
  period: string;
  status: WorkerPayrollStatus;
  paidAt?: string;
}

export type OwnerWallet = { usd: number };

const INITIAL_WORKER_PAYROLL: WorkerPayrollEntry[] = [
  {
    id: 'pay-001',
    workerId: 'w-001',
    workerName: 'Tinashe M.',
    role: 'driver',
    amountUsd: 130.0,
    period: 'Week of Aug 3',
    status: 'pending',
  },
  {
    id: 'pay-002',
    workerId: 'w-002',
    workerName: 'Sarah C.',
    role: 'tasker',
    amountUsd: 85.5,
    period: 'Week of Aug 3',
    status: 'pending',
  },
  {
    id: 'pay-003',
    workerId: 'w-004',
    workerName: 'Rutendo K.',
    role: 'driver',
    amountUsd: 96.0,
    period: 'Week of Aug 3',
    status: 'pending',
  },
  {
    id: 'pay-004',
    workerId: 'w-001',
    workerName: 'Tinashe M.',
    role: 'driver',
    amountUsd: 210.0,
    period: 'Week of Jul 27',
    status: 'paid',
    paidAt: '2026-08-03T09:00:00.000Z',
  },
  {
    id: 'pay-005',
    workerId: 'w-002',
    workerName: 'Sarah C.',
    role: 'tasker',
    amountUsd: 60.0,
    period: 'Week of Jul 27',
    status: 'paid',
    paidAt: '2026-08-03T09:00:00.000Z',
  },
];

const INITIAL_FLEET_VEHICLES: FleetVehicle[] = [
  {
    id: 'v-001',
    type: 'Sedan',
    plate: 'DEF 5678',
    driver: 'Tinashe M.',
    status: 'active',
    lastService: 'Jul 15, 2026',
  },
  {
    id: 'v-002',
    type: 'Bike',
    plate: 'ABC 1234',
    driver: 'Blessing N.',
    status: 'active',
    lastService: 'Jul 20, 2026',
  },
  {
    id: 'v-003',
    type: 'XL',
    plate: 'XYZ 9012',
    driver: 'Rutendo K.',
    status: 'active',
    lastService: 'Jul 22, 2026',
  },
  {
    id: 'v-004',
    type: 'Sedan',
    plate: 'GHI 7890',
    driver: null,
    status: 'maintenance',
    lastService: 'Jun 30, 2026',
  },
  {
    id: 'v-005',
    type: 'Kombi',
    plate: 'JKL 3456',
    driver: 'Farai N.',
    status: 'idle',
    lastService: 'Jul 10, 2026',
  },
];

const INITIAL_FLEET_ATTENDANCE: FleetAttendance[] = [
  { id: 'w-001', name: 'Tinashe M.', today: 'online', thisWeek: 5, thisMonth: 22, lateDays: 1 },
  { id: 'w-002', name: 'Sarah C.', today: 'on_task', thisWeek: 5, thisMonth: 24, lateDays: 0 },
  { id: 'w-003', name: 'Blessing N.', today: 'offline', thisWeek: 3, thisMonth: 18, lateDays: 3 },
  { id: 'w-004', name: 'Rutendo K.', today: 'online', thisWeek: 5, thisMonth: 25, lateDays: 0 },
  { id: 'w-005', name: 'Tanaka G.', today: 'online', thisWeek: 4, thisMonth: 20, lateDays: 1 },
  { id: 'w-006', name: 'Farai N.', today: 'offline', thisWeek: 1, thisMonth: 10, lateDays: 5 },
];

export type SupportTicketPriority = 'low' | 'medium' | 'high' | 'critical';

export interface SupportTicket {
  id: string;
  user: string;
  type: string;
  description: string;
  priority: SupportTicketPriority;
  status: string;
  assignedTo: string | null;
  created_at: string;
  messages: number;
}

export type SupportAgentStatus = 'online' | 'away';

export interface SupportAgent {
  id: string;
  name: string;
  openTickets: number;
  avgResponse: string;
  status: SupportAgentStatus;
}

const INITIAL_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: 'TCK-1001',
    user: 'James M.',
    type: 'Ride',
    description: 'Driver never showed up — charged $12.50',
    priority: 'high',
    status: 'open',
    assignedTo: null,
    created_at: 'Jul 28, 09:00',
    messages: 3,
  },
  {
    id: 'TCK-1002',
    user: 'Sarah T.',
    type: 'Shop',
    description: 'Item arrived damaged — requesting refund',
    priority: 'medium',
    status: 'in_progress',
    assignedTo: 'Alice',
    created_at: 'Jul 28, 08:00',
    messages: 7,
  },
  {
    id: 'TCK-1003',
    user: 'Tendai R.',
    type: 'Eat',
    description: 'Order was incorrect — missing items',
    priority: 'medium',
    status: 'open',
    assignedTo: null,
    created_at: 'Jul 27, 12:00',
    messages: 1,
  },
  {
    id: 'TCK-1004',
    user: 'Chiedza M.',
    type: 'Payment',
    description: 'Payment failed but account debited',
    priority: 'critical',
    status: 'open',
    assignedTo: null,
    created_at: 'Jul 27, 10:00',
    messages: 5,
  },
  {
    id: 'TCK-1005',
    user: 'Farai N.',
    type: 'Errands',
    description: 'Tasker damaged property during cleaning',
    priority: 'high',
    status: 'in_progress',
    assignedTo: 'Bob',
    created_at: 'Jul 26, 16:00',
    messages: 12,
  },
  {
    id: 'TCK-1006',
    user: 'Tanaka G.',
    type: 'Account',
    description: 'Cannot verify phone number for KYC',
    priority: 'low',
    status: 'waiting_on_user',
    assignedTo: 'Alice',
    created_at: 'Jul 26, 14:00',
    messages: 4,
  },
  {
    id: 'TCK-1007',
    user: 'Rutendo K.',
    type: 'Ride',
    description: 'Driver demanded cash after ride',
    priority: 'high',
    status: 'resolved',
    assignedTo: 'Carol',
    created_at: 'Jul 25, 11:00',
    messages: 8,
  },
  {
    id: 'TCK-1008',
    user: 'Kudzai M.',
    type: 'Shop',
    description: 'Vendor not responding to order',
    priority: 'low',
    status: 'closed',
    assignedTo: 'Bob',
    created_at: 'Jul 24, 09:00',
    messages: 6,
  },
];

const INITIAL_SUPPORT_AGENTS: SupportAgent[] = [
  { id: 'a1', name: 'Alice', openTickets: 8, avgResponse: '2m', status: 'online' },
  { id: 'a2', name: 'Bob', openTickets: 5, avgResponse: '5m', status: 'online' },
  { id: 'a3', name: 'Carol', openTickets: 3, avgResponse: '8m', status: 'away' },
];

export type UCPMerchantType = 'formal' | 'informal' | 'vendor';
export type UCPMerchantStatus = 'active' | 'paused' | 'error';

export interface UCPMerchant {
  id: string;
  name: string;
  type: UCPMerchantType;
  phone: string;
  rating: number;
  totalOrders: number;
  catalogItems: number;
  isVerified: boolean;
  lastSync: string;
  status: UCPMerchantStatus;
}

export interface UCPSyncError {
  merchant: string;
  name: string;
  error: string;
  time: string;
}

const INITIAL_UCP_MERCHANTS: UCPMerchant[] = [
  {
    id: 'm-001',
    name: 'OK Zimbabwe',
    type: 'formal',
    phone: '+263 77 123 4567',
    rating: 4.5,
    totalOrders: 1250,
    catalogItems: 3400,
    isVerified: true,
    lastSync: '2 min ago',
    status: 'active',
  },
  {
    id: 'm-002',
    name: 'TM Pick n Pay',
    type: 'formal',
    phone: '+263 78 234 5678',
    rating: 4.3,
    totalOrders: 980,
    catalogItems: 2800,
    isVerified: true,
    lastSync: '5 min ago',
    status: 'active',
  },
  {
    id: 'm-003',
    name: 'Spar Zimbabwe',
    type: 'formal',
    phone: '+263 71 345 6789',
    rating: 4.4,
    totalOrders: 720,
    catalogItems: 2100,
    isVerified: true,
    lastSync: '10 min ago',
    status: 'active',
  },
  {
    id: 'm-004',
    name: 'Mbare Fresh Produce',
    type: 'informal',
    phone: '+263 77 456 7890',
    rating: 4.7,
    totalOrders: 340,
    catalogItems: 85,
    isVerified: false,
    lastSync: '1 hour ago',
    status: 'active',
  },
  {
    id: 'm-005',
    name: "Nomsa's Kitchen",
    type: 'vendor',
    phone: '+263 78 567 8901',
    rating: 4.9,
    totalOrders: 210,
    catalogItems: 25,
    isVerified: true,
    lastSync: '3 hours ago',
    status: 'paused',
  },
  {
    id: 'm-006',
    name: "John's Electronics",
    type: 'vendor',
    phone: '+263 71 678 9012',
    rating: 4.2,
    totalOrders: 95,
    catalogItems: 45,
    isVerified: false,
    lastSync: '1 day ago',
    status: 'error',
  },
];

const INITIAL_UCP_SYNC_ERRORS: UCPSyncError[] = [
  {
    merchant: 'm-006',
    name: "John's Electronics",
    error: 'Product feed sync failed — invalid SKU format',
    time: 'Jul 29, 08:00',
  },
  {
    merchant: 'm-003',
    name: 'Spar Zimbabwe',
    error: 'Price mismatch detected for 12 items',
    time: 'Jul 28, 16:00',
  },
];

const INITIAL_CHAT_THREADS: ChatThreadItem[] = [
  {
    id: '1',
    name: 'Tinashe M.',
    lastMessage: 'I am on my way to pick you up now',
    timestamp: '2m',
    unreadCount: 3,
    mode: 'ride',
  },
  {
    id: '2',
    name: 'OK Zimbabwe',
    lastMessage: 'Your order has been dispatched and is on its way',
    timestamp: '15m',
    unreadCount: 1,
    mode: 'shop',
  },
  {
    id: '3',
    name: 'Chicken Inn',
    lastMessage: 'Your food will arrive in 10 minutes',
    timestamp: '1h',
    unreadCount: 0,
    mode: 'eat',
  },
  {
    id: '4',
    name: 'Rudo K.',
    lastMessage: 'Thanks for the recommendation!',
    timestamp: '3h',
    unreadCount: 0,
    mode: 'person',
  },
  {
    id: '5',
    name: 'TechZone',
    lastMessage: 'Your warranty claim has been approved',
    timestamp: 'Yesterday',
    unreadCount: 5,
    mode: 'shop',
  },
  {
    id: '6',
    name: 'Blessing N.',
    lastMessage: 'See you at the meeting point',
    timestamp: 'Yesterday',
    unreadCount: 0,
    mode: 'person',
  },
  {
    id: '7',
    name: 'Game Store',
    lastMessage: 'Your item is ready for collection',
    timestamp: 'Jul 22',
    unreadCount: 0,
    mode: 'shop',
  },
  {
    id: '8',
    name: 'Pizza Inn',
    lastMessage: 'Order confirmed. Preparing now.',
    timestamp: 'Jul 21',
    unreadCount: 0,
    mode: 'eat',
  },
];

const INITIAL_CHAT_MESSAGE_ITEMS: ChatMessageItem[] = [
  {
    id: 'CM-1001',
    threadId: '1',
    senderId: 'drv_tinashe',
    senderName: 'Tinashe M.',
    text: 'Good morning! I am heading to your pickup location now.',
    timestamp: '2026-07-28T07:20:00Z',
    read: true,
  },
  {
    id: 'CM-1002',
    threadId: '1',
    senderId: 'drv_tinashe',
    senderName: 'Tinashe M.',
    text: 'Traffic is light so we should be right on time.',
    timestamp: '2026-07-28T07:22:00Z',
    read: false,
  },
  {
    id: 'CM-1003',
    threadId: '1',
    senderId: 'drv_tinashe',
    senderName: 'Tinashe M.',
    text: 'I am on my way to pick you up now',
    timestamp: '2026-07-28T07:25:00Z',
    read: false,
  },
  {
    id: 'CM-1004',
    threadId: '2',
    senderId: 'ok_zimbabwe',
    senderName: 'OK Zimbabwe',
    text: 'Hi! We have confirmed your grocery order.',
    timestamp: '2026-07-28T06:50:00Z',
    read: true,
  },
  {
    id: 'CM-1005',
    threadId: '2',
    senderId: 'ok_zimbabwe',
    senderName: 'OK Zimbabwe',
    text: 'Your order has been dispatched and is on its way',
    timestamp: '2026-07-28T06:55:00Z',
    read: false,
  },
  {
    id: 'CM-1006',
    threadId: '3',
    senderId: 'chicken_inn',
    senderName: 'Chicken Inn',
    text: 'Your food will arrive in 10 minutes',
    timestamp: '2026-07-28T05:30:00Z',
    read: true,
  },
  {
    id: 'CM-1007',
    threadId: '4',
    senderId: 'rudo',
    senderName: 'Rudo K.',
    text: 'Thanks for the recommendation!',
    timestamp: '2026-07-28T03:00:00Z',
    read: true,
  },
  {
    id: 'CM-1008',
    threadId: '5',
    senderId: 'techzone',
    senderName: 'TechZone',
    text: 'We have received your warranty claim documents.',
    timestamp: '2026-07-27T12:00:00Z',
    read: false,
  },
  {
    id: 'CM-1009',
    threadId: '5',
    senderId: 'techzone',
    senderName: 'TechZone',
    text: 'Your warranty claim has been approved',
    timestamp: '2026-07-27T12:05:00Z',
    read: false,
  },
  {
    id: 'CM-1010',
    threadId: '6',
    senderId: 'blessing',
    senderName: 'Blessing N.',
    text: 'See you at the meeting point',
    timestamp: '2026-07-27T10:00:00Z',
    read: true,
  },
  {
    id: 'CM-1011',
    threadId: '7',
    senderId: 'game_store',
    senderName: 'Game Store',
    text: 'Your item is ready for collection',
    timestamp: '2026-07-22T09:00:00Z',
    read: true,
  },
  {
    id: 'CM-1012',
    threadId: '8',
    senderId: 'pizza_inn',
    senderName: 'Pizza Inn',
    text: 'Order confirmed. Preparing now.',
    timestamp: '2026-07-21T13:00:00Z',
    read: true,
  },
];

const SIMULATED_REPLIES: Record<ChatThreadMode, string[]> = {
  ride: [
    'I am 2 minutes away from your pickup now.',
    'The fare estimate looks correct — see you shortly.',
    'I have parked right at the entrance.',
    'No problem at all, happy to help!',
  ],
  shop: [
    'Your order has been packed and handed to the rider.',
    'We confirmed your order with the shop just now.',
    'Our rider picked up your items and is on the way.',
    'Thanks for shopping with us!',
  ],
  eat: [
    'Your food is being prepared in the kitchen now.',
    'The kitchen is plating your order — almost ready.',
    'Your rider is on the way with your order.',
    'Enjoy your meal!',
  ],
  errands: [
    'I am on my way to the location now.',
    'Almost done here — will update you shortly.',
    'All done! Let me know if you need anything else.',
    'Got it, thanks for the update.',
  ],
  person: [
    'Thanks for the message!',
    'Sounds good — talk soon.',
    'Noted, I will get back to you shortly.',
  ],
};

const INITIAL_CRAVINGS: CravingsList[] = [
  {
    id: 'cr1',
    dishName: 'Truffle Mushroom Pizza',
    restaurantName: 'Pizzinni',
    price: 14.0,
    addedAt: '2 days ago',
    gradientColors: ['#004D40', '#4CAF50'],
    icon: 'pizza',
  },
  {
    id: 'cr2',
    dishName: 'Loaded Nachos Supreme',
    restaurantName: "Nando's",
    price: 11.0,
    addedAt: '3 days ago',
    gradientColors: ['#2E7D32', '#4ADE80'],
    icon: 'cafe',
  },
  {
    id: 'cr3',
    dishName: 'Wagyu Beef Steak',
    restaurantName: 'Amanzi',
    price: 28.0,
    addedAt: '1 week ago',
    gradientColors: ['#212121', '#334155'],
    icon: 'restaurant',
  },
];

const CART_RESERVE_MINUTES = 10;

const INITIAL_PICK_BATCHES: PickBatch[] = [
  { id: 'PB-1', label: 'Batch 1 · Samora Grocers', savingsUsd: 2.5, done: false },
  { id: 'PB-2', label: 'Batch 2 · Highfield Market', savingsUsd: 1.5, done: false },
];

const INITIAL_STOCKS: StockItem[] = [
  {
    id: 'STK-1',
    name: 'Fresh Tomatoes (1kg)',
    category: 'Produce',
    qty: 48,
    min: 10,
    unit: 'units',
    priceUsd: 2.4,
  },
  {
    id: 'STK-2',
    name: 'Green Vegetables (bunch)',
    category: 'Produce',
    qty: 36,
    min: 8,
    unit: 'units',
    priceUsd: 1.2,
  },
  {
    id: 'STK-3',
    name: 'Sadza & Relish',
    category: 'Prepared',
    qty: 24,
    min: 6,
    unit: 'units',
    priceUsd: 4.5,
  },
  {
    id: 'STK-4',
    name: 'Cooking Oil (2L)',
    category: 'Pantry',
    qty: 18,
    min: 5,
    unit: 'bottles',
    priceUsd: 8.9,
  },
  {
    id: 'STK-5',
    name: 'Rice (25kg Bag)',
    category: 'Pantry',
    qty: 12,
    min: 3,
    unit: 'bags',
    priceUsd: 42,
  },
  {
    id: 'STK-6',
    name: 'Chicken & Chips',
    category: 'Prepared',
    qty: 15,
    min: 4,
    unit: 'units',
    priceUsd: 6.5,
  },
  {
    id: 'STK-7',
    name: 'Coca-Cola',
    category: 'Beverages',
    qty: 60,
    min: 15,
    unit: 'units',
    priceUsd: 1.2,
  },
  {
    id: 'STK-8',
    name: 'Chocolate Cake',
    category: 'Bakery',
    qty: 8,
    min: 3,
    unit: 'units',
    priceUsd: 12,
  },
  {
    id: 'STK-9',
    name: 'iPhone Charger Cable',
    category: 'Electronics',
    qty: 4,
    min: 5,
    unit: 'units',
    priceUsd: 9.5,
  },
  {
    id: 'STK-10',
    name: 'Sunscreen SPF50',
    category: 'Beauty',
    qty: 6,
    min: 4,
    unit: 'units',
    priceUsd: 14,
  },
];

const INITIAL_PICK_QUEUE: PickTask[] = [
  {
    id: 'PK-1',
    orderId: 'SH-1001',
    itemName: 'Cement (20 kg)',
    qty: 2,
    aisle: 'A3',
    batchId: 'PB-1',
    done: false,
  },
  {
    id: 'PK-2',
    orderId: 'SH-1001',
    itemName: 'Maheu 12-pack',
    qty: 1,
    aisle: 'B1',
    batchId: 'PB-1',
    done: false,
  },
  {
    id: 'PK-3',
    orderId: 'SH-1002',
    itemName: 'Sadza mealie meal',
    qty: 3,
    aisle: 'A1',
    batchId: 'PB-1',
    done: false,
  },
  {
    id: 'PK-4',
    orderId: 'SH-1003',
    itemName: 'Cooking oil (2L)',
    qty: 2,
    aisle: 'C2',
    batchId: 'PB-2',
    done: false,
  },
  {
    id: 'PK-5',
    orderId: 'SH-1003',
    itemName: 'Sugar (1 kg)',
    qty: 1,
    aisle: 'C3',
    batchId: 'PB-2',
    done: false,
  },
];

const INITIAL_TASK_CHECKLISTS: Record<string, TaskChecklist> = {
  'TASK-001': {
    taskId: 'TASK-001',
    updatedAt: '2026-07-28T09:00:00Z',
    steps: [
      { label: 'Kitchen & surfaces', done: true },
      { label: 'Bathrooms scrubbed', done: true },
      { label: 'Bedrooms dusted', done: false },
      { label: 'Floors vacuumed & mopped', done: false },
      { label: 'Final walkthrough & photo proof', done: false },
    ],
  },
};

const INITIAL_PERFORMANCE_GRID: PerformanceCell[] = (() => {
  const cells: PerformanceCell[] = [];
  const pattern: Record<number, number[]> = {
    1: [0, 0, 0, 1, 1, 1, 2, 2, 2, 1, 1, 0],
    2: [0, 1, 1, 2, 2, 2, 3, 3, 2, 2, 1, 0],
    3: [0, 1, 1, 1, 2, 3, 3, 2, 2, 1, 1, 0],
    4: [0, 0, 1, 2, 2, 2, 2, 2, 1, 1, 0, 0],
    5: [0, 1, 2, 3, 3, 3, 2, 2, 1, 1, 0, 0],
    6: [0, 0, 1, 1, 1, 2, 2, 2, 2, 1, 1, 0],
  };
  Object.entries(pattern).forEach(([dayStr, vals]) => {
    const day = Number(dayStr);
    vals.forEach((intensity, hour) => {
      if (intensity > 0) cells.push({ day, hour: hour + 6, intensity });
    });
  });
  return cells;
})();

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(currentUser);
  const [activeMode, setActiveMode] = useState<Mode>('ride');
  const [cart, setCart] = useState<CartItemType[]>([]);
  const [notifications] = useState(currentUser.notifications);
  const [currentOrder, setCurrentOrder] = useState<CurrentOrder | null>(null);
  const [walletBalance, setWalletBalance] = useState({ usd: 45.0, zig: 1620 });
  const [activeRide, setActiveRide] = useState<ActiveRide | null>(null);
  const [rideRequests, setRideRequests] = useState<RideRequest[]>(INITIAL_RIDE_REQUESTS);
  const [rideEscrows, setRideEscrows] = useState<Record<string, EscrowTransaction>>({});
  const [orderEscrows, setOrderEscrows] = useState<Record<string, EscrowTransaction>>({});
  const [ownerWallet, setOwnerWallet] = useState<OwnerWallet>({ usd: 250.0 });
  const [workerPayroll, setWorkerPayroll] = useState<WorkerPayrollEntry[]>(INITIAL_WORKER_PAYROLL);
  const [cartReservation, setCartReservation] = useState<CartReservation | null>(null);
  const [groupBuy, setGroupBuy] = useState<GroupBuyState>({
    active: false,
    participants: 1,
    discountPct: 0,
  });
  const [dispatchLog, setDispatchLog] = useState<DispatchResult[]>([]);
  const [hotSwapLog, setHotSwapLog] = useState<HotSwapLog[]>([]);
  const [syncQueue, setSyncQueue] = useState<SyncEvent[]>([]);
  const [lastSyncAt, setLastSyncAt] = useState<LastSyncMap>({ critical: 0, batch: 0, queued: 0 });
  const [geofence, setGeofence] = useState<GeofenceState>({
    active: false,
    nearPickup: false,
    lastDistanceM: 99999,
    alerted: false,
  });
  const [goodwillCredits, setGoodwillCredits] = useState<GoodwillCredit[]>([]);
  const [sosAlerts, setSosAlerts] = useState<SosAlert[]>([]);
  const [avoidedRoads, setAvoidedRoads] = useState<string[]>([]);
  const [rtEvents, setRtEvents] = useState<RtEvent[]>([]);
  const [stocks, setStocks] = useState<StockItem[]>(INITIAL_STOCKS);
  const [pickQueue, setPickQueue] = useState<PickTask[]>(INITIAL_PICK_QUEUE);
  const [pickBatches, setPickBatches] = useState<PickBatch[]>(INITIAL_PICK_BATCHES);
  const [taskChecklists, setTaskChecklists] =
    useState<Record<string, TaskChecklist>>(INITIAL_TASK_CHECKLISTS);
  const [guardianMode, setGuardianMode] = useState({ active: false, contact: 'Tendai (Guardian)' });
  const [performanceGrid, setPerformanceGrid] =
    useState<PerformanceCell[]>(INITIAL_PERFORMANCE_GRID);
  const [eatEventLog, setEatEventLog] = useState<EatOrderEvent[]>([]);
  const [flashDeals, setFlashDeals] = useState<EatFlashDeal[]>([
    {
      id: 'flash-bvisa-1',
      mode: 'eat',
      title: 'Bvisa Flash Deal: 20% off wraps',
      discountPct: 20,
      active: false,
    },
  ]);
  const [rideHistory, setRideHistory] = useState<RideHistoryEntry[]>(INITIAL_HISTORY);
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>(INITIAL_SAVED_PLACES);
  const [ridePreferences, setRidePreferences] = useState<RidePreferences>(INITIAL_RIDE_PREFS);
  const [quickRebook, setQuickRebook] = useState<RideHistoryEntry[]>(INITIAL_HISTORY.slice(0, 3));
  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>(INITIAL_SAVED_ROUTES);
  const [rideDisputes, setRideDisputes] = useState<RideDispute[]>([]);
  const [rideAnalytics] = useState<RideAnalytics>(INITIAL_ANALYTICS);
  const [lastReceipt, setLastReceipt] = useState<RideReceipt | null>(null);

  // Errands state
  const [errandsTasks, setErrandsTasks] =
    useState<import('../types').ErrandTask[]>(INITIAL_ERRANDS_TASKS);
  const [errandsHistory, setErrandsHistory] =
    useState<import('../types').ErrandsHistoryEntry[]>(INITIAL_ERRANDS_HISTORY);
  const [favoriteTaskers, setFavoriteTaskers] = useState<string[]>(['tsk_001', 'tsk_003']);
  const [errandsChatMessages, setErrandsChatMessages] =
    useState<import('../types').ErrandsChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [cravingsList, setCravingsList] = useState<CravingsList[]>(INITIAL_CRAVINGS);

  // Parcel state
  const [parcelShipments, setParcelShipments] = useState<Shipment[]>(MOCK_SHIPMENTS);

  // Order lifecycle + chat state
  const [orderHistory, setOrderHistory] = useState<OrderHistoryEntry[]>(INITIAL_ORDER_HISTORY);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(
    mockMenuItems.map((item) => ({
      ...item,
      available: item.id !== 'MENU-459',
    }))
  );
  const [chatThreads, setChatThreads] = useState<ChatThreadItem[]>(INITIAL_CHAT_THREADS);
  const [chatMessages, setChatMessages] = useState<ChatMessageItem[]>(INITIAL_CHAT_MESSAGE_ITEMS);
  const chatThreadsRef = useRef<ChatThreadItem[]>(INITIAL_CHAT_THREADS);
  useEffect(() => {
    chatThreadsRef.current = chatThreads;
  }, [chatThreads]);

  // Driver Safety & Compliance state
  const [driverVerification, setDriverVerification] = useState<DriverVerification | null>(() =>
    buildInitialDriverVerification({
      driverId: 'usr_driver_01',
      driverName: 'Tinashe M.',
      driverPhone: '+263 71 567 8901',
    })
  );
  const [sobrietyChecks, setSobrietyChecks] = useState<SobrietyCheck[]>([]);
  const [sobrietyDeclaration, setSobrietyDeclaration] = useState<SobrietyDeclaration | null>(
    () => ({
      id: `SD-${Date.now().toString(36).toUpperCase()}`,
      driverId: 'usr_driver_01',
      confirmed: true,
      declaredAt: new Date().toISOString(),
      expiresAt: getSobrietyDeclarationExpiry(),
    })
  );

  const switchRole = useCallback((role: UserRole) => {
    setUser((prev) => {
      const match = mockUsers.find((u) => u.role === role);
      return match ?? { ...prev, role };
    });
  }, []);

  const signOut = useCallback(() => {
    setUser(currentUser);
  }, []);

  const deductFromWallet = useCallback(
    (amount: { usd: number; zig: number }) => {
      if (walletBalance.usd < amount.usd) return false;
      setWalletBalance((prev) => ({
        usd: Math.round((prev.usd - amount.usd) * 100) / 100,
        zig: prev.zig - amount.zig,
      }));
      return true;
    },
    [walletBalance.usd, walletBalance.zig]
  );

  const addToWallet = useCallback((amount: { usd: number; zig: number }) => {
    setWalletBalance((prev) => ({
      usd: Math.round((prev.usd + amount.usd) * 100) / 100,
      zig: prev.zig + amount.zig,
    }));
  }, []);

  const enqueueSync = useCallback((kind: string, tier: SyncTier, entity?: string) => {
    const event: SyncEvent = {
      id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kind,
      tier,
      at: new Date().toISOString(),
      synced: false,
      entity,
    };
    setSyncQueue((prev) => [event, ...prev].slice(0, 50));
  }, []);

  const flushSyncTier = useCallback((tier: SyncTier) => {
    setSyncQueue((prev) => prev.map((e) => (e.tier === tier ? { ...e, synced: true } : e)));
    setLastSyncAt((prev) => ({ ...prev, [tier]: Date.now() }));
  }, []);

  const publishRtEvent = useCallback((event: Omit<RtEvent, 'id' | 'at'>) => {
    const entry: RtEvent = {
      ...event,
      id: `rt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      at: new Date().toISOString(),
    };
    setRtEvents((prev) => [entry, ...prev].slice(0, 40));
  }, []);

  const restockItem = useCallback((id: string, qty: number) => {
    setStocks((prev) =>
      prev.map((it) => (it.id === id ? { ...it, qty: Math.max(0, it.qty + qty) } : it))
    );
  }, []);

  const applyOrderToStock = useCallback(
    (items: CartItemType[]) => {
      const affected: string[] = [];
      const next = stocks.map((st) => {
        const item = items.find((i) => i.name.toLowerCase() === st.name.toLowerCase());
        if (!item) return st;
        affected.push(st.name);
        return { ...st, qty: Math.max(0, st.qty - item.qty) };
      });
      if (affected.length === 0) return;
      setStocks(next);
      enqueueSync(`stock_after_order:${affected.length}`, 'batch', 'inventory');
      publishRtEvent({
        kind: 'stock.decremented',
        entityType: 'stock',
        title: 'Stock decremented',
        detail: `${affected.join(', ')} deducted from inventory`,
        tone: 'info',
      });
      for (const item of next.filter((st) => st.qty > 0 && st.qty <= st.min)) {
        publishRtEvent({
          kind: 'stock.low',
          entityType: 'stock',
          entityId: item.id,
          title: `Low stock: ${item.name}`,
          detail: `${item.qty} ${item.unit} left (min ${item.min})`,
          tone: 'warning',
        });
      }
    },
    [stocks, enqueueSync, publishRtEvent]
  );

  const updateRideStatus = useCallback(
    (status: RideStatus) => {
      setActiveRide((prev) => {
        if (!prev) return null;
        const updated = { ...prev, status };
        if (status === 'canceled') updated.cancelledAt = new Date().toISOString();
        if (status === 'completed') updated.completedAt = new Date().toISOString();
        return updated;
      });
      enqueueSync(`ride_status:${status}`, 'critical', activeRide?.id);
      publishRtEvent({
        kind: 'ride.status',
        entityType: 'ride',
        entityId: activeRide?.id,
        title: `Ride status → ${status}`,
        detail: activeRide?.driver?.name
          ? `${activeRide.driver.name} ${status} your ride`
          : undefined,
        tone: status === 'completed' ? 'success' : status === 'canceled' ? 'danger' : 'info',
      });
    },
    [activeRide, enqueueSync, publishRtEvent]
  );

  const createRideEscrow = useCallback(
    (
      payee: { payeeId: string; payeeName: string; role: string; amount: number },
      totalAmountUsd?: number
    ): EscrowTransaction | null => {
      if (!activeRide) return null;
      const total = totalAmountUsd ?? activeRide.acceptedBidUsd ?? activeRide.fare.usd;
      const tx = createEscrow({
        orderId: activeRide.id,
        mode: 'ride',
        payerId: user.id,
        payees: [payee],
        totalAmount: total,
        currency: 'USD',
      });
      setRideEscrows((prev) => ({ ...prev, [activeRide.id]: tx }));
      setActiveRide((prev) =>
        prev ? { ...prev, escrowRef: tx.id, escrowStatus: tx.status } : prev
      );
      return tx;
    },
    [activeRide, user.id]
  );

  const settleToOwnerWallet = useCallback((amountUsd: number) => {
    if (!Number.isFinite(amountUsd) || amountUsd <= 0) return;
    setOwnerWallet((prev) => ({
      usd: Math.round((prev.usd + amountUsd) * 100) / 100,
    }));
  }, []);

  const releaseRideEscrow = useCallback((): boolean => {
    if (!activeRide?.escrowRef) return false;
    const tx = rideEscrows[activeRide.escrowRef];
    if (!tx) return false;
    const result = releaseEscrow(tx, 'ride', true);
    setRideEscrows((prev) => ({ ...prev, [activeRide.escrowRef!]: { ...tx } }));
    setActiveRide((prev) => (prev ? { ...prev, escrowStatus: tx.status } : prev));
    if (result.success) {
      settleToOwnerWallet(tx.totalAmount - tx.platformFee);
    }
    return result.success;
  }, [activeRide, rideEscrows, settleToOwnerWallet]);

  const createOrderEscrow = useCallback(
    (
      orderId: string,
      mode: string,
      payee: { payeeId: string; payeeName: string; role: string; amount: number },
      totalAmountUsd: number
    ): EscrowTransaction | null => {
      const tx = createEscrow({
        orderId,
        mode,
        payerId: user.id,
        payees: [payee],
        totalAmount: totalAmountUsd,
        currency: 'USD',
      });
      setOrderEscrows((prev) => ({ ...prev, [orderId]: tx }));
      enqueueSync(`escrow_created:${orderId}`, 'critical', orderId);
      publishRtEvent({
        kind: 'payment.held',
        entityType: 'order',
        entityId: orderId,
        title: 'Payment held in escrow',
        detail: `$${tx.totalAmount.toFixed(2)} secured until fulfilment`,
        tone: 'info',
      });
      return tx;
    },
    [user.id, enqueueSync, publishRtEvent]
  );

  const releaseOrderEscrow = useCallback(
    (orderId: string): boolean => {
      const tx = orderEscrows[orderId];
      if (!tx) return false;
      const result = releaseEscrow(tx, 'eat', true);
      setOrderEscrows((prev) => ({ ...prev, [orderId]: { ...tx } }));
      if (result.success) {
        settleToOwnerWallet(tx.totalAmount - tx.platformFee);
      }
      enqueueSync(`escrow_released:${orderId}`, 'critical', orderId);
      publishRtEvent({
        kind: 'payment.released',
        entityType: 'order',
        entityId: orderId,
        title: 'Escrow released',
        detail: `$${(tx.totalAmount - tx.platformFee).toFixed(2)} settled to vendor wallet`,
        tone: 'success',
      });
      return result.success;
    },
    [orderEscrows, settleToOwnerWallet, enqueueSync, publishRtEvent]
  );

  const refundOrderEscrow = useCallback(
    (orderId: string, percent = 1, reason = 'Refunded'): number => {
      const tx = orderEscrows[orderId];
      if (!tx) return 0;
      const refundUsd = Math.round(tx.totalAmount * percent * 100) / 100;
      refundEscrowPartial(tx, refundUsd, reason);
      setOrderEscrows((prev) => ({ ...prev, [orderId]: { ...tx } }));
      return Math.round(refundUsd * 100) / 100;
    },
    [orderEscrows]
  );

  const clearActiveRide = useCallback(() => setActiveRide(null), []);

  const acceptRideRequest = useCallback(
    (requestId: string): string | null => {
      const request = rideRequests.find((r) => r.id === requestId);
      if (!request) return 'Ride request not found';
      if (request.rider === user.name) {
        return 'You cannot hire yourself. Please use your client account.';
      }
      setRideRequests((prev) => prev.filter((r) => r.id !== requestId));
      setActiveRide((prev) => {
        if (prev && (prev.status === 'searching' || prev.id === requestId)) {
          return {
            ...prev,
            id: prev.id === requestId ? prev.id : requestId,
            status: 'accepted' as const,
            pickup: request.pickup,
            dropoff: request.dropoff,
            distanceKm: request.distanceKm,
            etaSeconds: request.etaSeconds,
            fare: { usd: request.fareUsd, zig: 0 },
            driver: DRIVER_IDENTITY,
          };
        }
        return {
          id: requestId,
          status: 'accepted' as const,
          vehicleId: 'veh_001',
          pickup: request.pickup,
          dropoff: request.dropoff,
          stops: [],
          fare: { usd: request.fareUsd, zig: 0 },
          driver: DRIVER_IDENTITY,
          etaSeconds: request.etaSeconds,
          distanceKm: request.distanceKm,
          createdAt: new Date().toISOString(),
          favorite: false,
          preferences: { wheelchair: false, childSeat: false, quietRide: false },
          insurance: true,
          billingType: 'personal',
          trafficLevel: 'moderate',
          altRoutes: [],
        };
      });
      return null;
    },
    [rideRequests, user.name]
  );

  const declineRideRequest = useCallback((requestId: string) => {
    setRideRequests((prev) => prev.filter((r) => r.id !== requestId));
  }, []);

  const toggleRideFavorite = useCallback(() => {
    setActiveRide((prev) => (prev ? { ...prev, favorite: !prev.favorite } : null));
  }, []);

  const addRideToHistory = useCallback((entry: RideHistoryEntry) => {
    setRideHistory((prev) => [entry, ...prev]);
    const orderEntry: OrderHistoryEntry = {
      id: entry.id,
      mode: 'ride',
      title: entry.route,
      amount: `$${entry.amount.usd.toFixed(2)}`,
      date: entry.date,
      provider: entry.driver ? `Driver: ${entry.driver}` : 'Driver',
      status: entry.status,
      placedAt: new Date().toISOString(),
    };
    setOrderHistory((prev) => {
      const idx = prev.findIndex((o) => o.id === entry.id);
      if (idx >= 0) return prev.map((o) => (o.id === entry.id ? orderEntry : o));
      return [orderEntry, ...prev];
    });
  }, []);

  // Mirror the live ride into orderHistory so rides flow through the same
  // lifecycle / real-time / sync / trigger systems as shop, eat and errands.
  useEffect(() => {
    if (!activeRide) return;
    const liveStatuses: RideStatus[] = [
      'accepted',
      'payment_escrow_held',
      'en_route',
      'arrived',
      'qr_handoff_verifying',
      'in_progress',
      'completed',
      'canceled',
    ];
    if (!liveStatuses.includes(activeRide.status)) return;
    const orderStatus = rideStatusToOrderStatus(activeRide.status);
    const amountUsd = activeRide.acceptedBidUsd ?? activeRide.fare.usd;
    setOrderHistory((prev) => {
      const existing = prev.find((o) => o.id === activeRide.id);
      if (existing) {
        return prev.map((o) =>
          o.id === activeRide.id
            ? {
                ...o,
                status: orderStatus,
                stageSeconds: stageDurationFor(orderStatus),
                eta: ORDER_STAGE_LABEL[orderStatus],
                provider: activeRide.driver ? `Driver: ${activeRide.driver.name}` : o.provider,
              }
            : o
        );
      }
      const entry: OrderHistoryEntry = {
        id: activeRide.id,
        mode: 'ride',
        title: `${activeRide.pickup} → ${activeRide.dropoff}`,
        amount: `$${amountUsd.toFixed(2)}`,
        date: new Date(activeRide.createdAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        provider: activeRide.driver ? `Driver: ${activeRide.driver.name}` : 'Driver',
        status: orderStatus,
        stageSeconds: stageDurationFor(orderStatus),
        eta: ORDER_STAGE_LABEL[orderStatus],
        placedAt: activeRide.createdAt,
      };
      return [entry, ...prev];
    });
  }, [activeRide]);

  const addSavedPlace = useCallback((place: SavedPlace) => {
    setSavedPlaces((prev) => [...prev, place]);
  }, []);

  const removeSavedPlace = useCallback((id: string) => {
    setSavedPlaces((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const addQuickRebook = useCallback((entry: RideHistoryEntry) => {
    setQuickRebook((prev) => {
      const filtered = prev.filter((r) => r.id !== entry.id);
      return [entry, ...filtered].slice(0, 5);
    });
  }, []);

  const addSavedRoute = useCallback((route: SavedRoute) => {
    setSavedRoutes((prev) => [route, ...prev]);
  }, []);

  const removeSavedRoute = useCallback((id: string) => {
    setSavedRoutes((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const addRideDispute = useCallback((dispute: RideDispute) => {
    setRideDisputes((prev) => [dispute, ...prev]);
  }, []);

  const addErrandsTask = useCallback((task: import('../types').ErrandTask) => {
    setErrandsTasks((prev) => [task, ...prev]);
    const orderEntry: OrderHistoryEntry = {
      id: task.id,
      mode: 'errands',
      title: task.title || task.serviceName,
      amount: `$${task.estimate.toFixed(2)}`,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      provider: task.taskerName ? `Tasker: ${task.taskerName}` : 'Tasker',
      status: errandStatusToOrderStatus(task.status),
      placedAt: new Date().toISOString(),
    };
    setOrderHistory((prev) => [orderEntry, ...prev]);
  }, []);

  const updateErrandsTask = useCallback(
    (id: string, updates: Partial<import('../types').ErrandTask>) => {
      setErrandsTasks((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
        )
      );
      if (updates.status) {
        setOrderHistory((prev) =>
          prev.map((o) =>
            o.id === id && o.mode === 'errands'
              ? {
                  ...o,
                  status: errandStatusToOrderStatus(updates.status as TaskStatus),
                  eta: ORDER_STAGE_LABEL[errandStatusToOrderStatus(updates.status as TaskStatus)],
                  stageSeconds: stageDurationFor(
                    errandStatusToOrderStatus(updates.status as TaskStatus)
                  ),
                }
              : o
          )
        );
      }
    },
    []
  );

  const cancelErrandsTask = useCallback(
    (id: string) => {
      const task = errandsTasks.find((t) => t.id === id);
      if (task) {
        const historyEntry: ErrandsHistoryEntry = {
          id: task.id,
          serviceName: task.serviceName,
          category: task.category,
          title: task.title,
          location: task.location,
          date: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          amount: task.estimate,
          status: 'cancelled',
          taskerName: task.taskerName || 'Unassigned',
          duration: task.duration,
        };
        setErrandsHistory((prev) => [historyEntry, ...prev]);
      }
      setErrandsTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? { ...t, status: 'cancelled' as const, cancelledAt: new Date().toISOString() }
            : t
        )
      );
      setOrderHistory((prev) =>
        prev.map((o) =>
          o.id === id && o.mode === 'errands'
            ? {
                ...o,
                status: 'canceled',
                eta: ORDER_STAGE_LABEL.canceled,
                stageSeconds: stageDurationFor('canceled'),
              }
            : o
        )
      );
      refundOrderEscrow(id, 1, 'Errand cancelled before completion');
    },
    [errandsTasks, refundOrderEscrow]
  );

  const completeErrandsTask = useCallback(
    (id: string) => {
      const task = errandsTasks.find((t) => t.id === id);
      if (task) {
        const historyEntry: ErrandsHistoryEntry = {
          id: task.id,
          serviceName: task.serviceName,
          category: task.category,
          title: task.title,
          location: task.location,
          date: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          amount: task.estimate,
          status: 'completed',
          taskerName: task.taskerName || 'Unknown',
          taskerRating: task.taskerRating,
          duration: task.duration,
        };
        setErrandsHistory((prev) => [historyEntry, ...prev]);
      }
      setErrandsTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? { ...t, status: 'completed' as const, completedAt: new Date().toISOString() }
            : t
        )
      );
      setOrderHistory((prev) =>
        prev.map((o) =>
          o.id === id && o.mode === 'errands'
            ? {
                ...o,
                status: 'completed',
                eta: ORDER_STAGE_LABEL.completed,
                stageSeconds: stageDurationFor('completed'),
              }
            : o
        )
      );
      releaseOrderEscrow(id);
    },
    [errandsTasks, releaseOrderEscrow]
  );

  const acceptErrandsTask = useCallback(
    (taskId: string, taskerId: string, taskerName?: string, taskerRating?: number) => {
      if (taskerId === user.id) return;
      updateErrandsTask(taskId, {
        status: 'accepted',
        taskerId,
        taskerName: taskerName ?? 'Tasker',
        taskerRating,
      });
    },
    [updateErrandsTask, user.id]
  );

  const declineErrandsTask = useCallback(
    (taskId: string) => {
      updateErrandsTask(taskId, {
        status: 'posted',
        taskerId: undefined,
        taskerName: undefined,
        taskerRating: undefined,
      });
    },
    [updateErrandsTask]
  );

  // Simulated errands matching + live task progression
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      const assignments: {
        id: string;
        taskerId: string;
        taskerName: string;
        taskerRating: number;
      }[] = [];
      const transitions: { id: string; status: TaskStatus }[] = [];

      errandsTasks.forEach((task) => {
        const age = now - new Date(task.updatedAt).getTime();
        if (task.status === 'posted' && !task.taskerId && age >= 8000) {
          const matches = matchErrandTaskers(
            { lat: -17.8312, lng: 31.0332 },
            mockTaskers.map((t) => ({ ...t })),
            task.serviceName.split(' ')
          );
          const matched = matches[0];
          if (!matched) return;
          const pool = mockTaskers.find((t) => t.id === matched.providerId);
          const fallback: AuctionBidder = {
            taskerId: matched.providerId,
            taskerName: matched.name,
            rating: pool?.rating ?? matched.ratingScore * 5,
            bidTime: 0,
            accepted: true,
          };
          let acceptedBidder = fallback;
          if (task.formValues?.urgent) {
            const auction = createUrgentAuction(task.id, task.title, task.budget);
            let resolved = auction;
            matches.slice(0, 3).forEach((m) => {
              const t = mockTaskers.find((x) => x.id === m.providerId);
              resolved = submitBid(resolved, m.providerId, m.name, t?.rating ?? 4.5);
            });
            const result = resolveAuction(resolved);
            if (result.acceptedBidder) acceptedBidder = result.acceptedBidder;
          }
          assignments.push({
            id: task.id,
            taskerId: acceptedBidder.taskerId,
            taskerName: acceptedBidder.taskerName,
            taskerRating: acceptedBidder.rating,
          });
        } else if (task.status === 'accepted' && age >= 15000) {
          transitions.push({ id: task.id, status: 'en_route' });
        } else if (task.status === 'en_route' && age >= 25000) {
          transitions.push({ id: task.id, status: 'in_progress' });
        }
      });

      assignments.forEach((a) => {
        acceptErrandsTask(a.id, a.taskerId, a.taskerName, a.taskerRating);
        publishRtEvent({
          kind: 'dispatch.assigned',
          entityType: 'dispatch',
          entityId: a.id,
          title: `Tasker assigned: ${a.taskerName}`,
          detail: `Task ${a.id} matched via matching algorithm`,
          tone: 'success',
        });
      });
      transitions.forEach((t) => updateErrandsTask(t.id, { status: t.status }));
      if (assignments.length > 0 || transitions.length > 0) {
        enqueueSync(
          `errands_matching:${assignments.length}/${transitions.length}`,
          'batch',
          'errands'
        );
      }
    }, 6000);
    return () => clearInterval(timer);
  }, [errandsTasks, acceptErrandsTask, updateErrandsTask, enqueueSync, publishRtEvent]);

  // Parcel callbacks
  const addParcelShipment = useCallback(
    (
      input: Omit<Shipment, 'id' | 'status' | 'estimatedDate'> & { estimatedDate?: string }
    ): Shipment => {
      const shipment: Shipment = {
        ...input,
        id: `PARCEL-${Date.now().toString(36).toUpperCase()}`,
        status: 'booking' as ShipmentStatus,
        estimatedDate: input.estimatedDate ?? 'Today',
      };
      setParcelShipments((prev) => [shipment, ...prev]);
      return shipment;
    },
    []
  );

  const updateParcelShipment = useCallback((id: string, updates: Partial<Shipment>) => {
    setParcelShipments((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  }, []);

  const completeParcelShipment = useCallback(
    (id: string) => {
      setParcelShipments((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: 'delivered' as ShipmentStatus } : s))
      );
      releaseOrderEscrow(id);
    },
    [releaseOrderEscrow]
  );

  const cancelParcelShipment = useCallback(
    (id: string) => {
      setParcelShipments((prev) => prev.filter((s) => s.id !== id));
      setOrderHistory((prev) =>
        prev.map((o) =>
          o.id === id && o.mode === 'ride' && o.title.startsWith('Parcel ·')
            ? {
                ...o,
                status: 'canceled',
                eta: ORDER_STAGE_LABEL.canceled,
                stageSeconds: stageDurationFor('canceled'),
              }
            : o
        )
      );
      refundOrderEscrow(id, 1, 'Parcel cancelled before pickup');
    },
    [refundOrderEscrow]
  );

  const rateErrandsTask = useCallback((id: string, rating: number, review: string) => {
    setErrandsTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, userRating: rating, userReview: review } : t))
    );
    setErrandsHistory((prev) => prev.map((h) => (h.id === id ? { ...h, userRating: rating } : h)));
  }, []);

  const toggleFavoriteTasker = useCallback((taskerId: string) => {
    setFavoriteTaskers((prev) =>
      prev.includes(taskerId) ? prev.filter((id) => id !== taskerId) : [...prev, taskerId]
    );
  }, []);

  const sendErrandsMessage = useCallback(
    (taskId: string, senderId: string, senderName: string, text: string) => {
      const msg: import('../types').ErrandsChatMessage = {
        id: `MSG-${Date.now()}`,
        taskId,
        senderId,
        senderName,
        text,
        timestamp: new Date().toISOString(),
        read: false,
      };
      setErrandsChatMessages((prev) => [...prev, msg]);
    },
    []
  );

  const getErrandsTask = useCallback(
    (id: string) => {
      return errandsTasks.find((t) => t.id === id);
    },
    [errandsTasks]
  );

  const addToCravings = useCallback((item: CravingsList) => {
    setCravingsList((prev) => {
      if (prev.find((c) => c.id === item.id)) return prev;
      return [item, ...prev];
    });
  }, []);

  const removeFromCravings = useCallback((id: string) => {
    setCravingsList((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const toggleCraving = useCallback((item: CravingsList) => {
    setCravingsList((prev) => {
      const exists = prev.find((c) => c.id === item.id);
      if (exists) return prev.filter((c) => c.id !== item.id);
      return [item, ...prev];
    });
  }, []);

  const addToCart = useCallback((item: CartItemType) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id && i.variant === item.variant);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id && i.variant === item.variant
            ? { ...i, qty: i.qty + item.qty, price: item.price }
            : i
        );
      }
      return [...prev, item];
    });
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, variant: string | undefined, newQty: number) => {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((i) => !(i.id === id && i.variant === variant)));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.id === id && i.variant === variant ? { ...i, qty: newQty } : i))
    );
  }, []);

  const decrementQuantity = useCallback((id: string, variant: string | undefined) => {
    setCart((prev) => {
      const item = prev.find((i) => i.id === id && i.variant === variant);
      if (!item) return prev;
      if (item.qty <= 1) {
        return prev.filter((i) => !(i.id === id && i.variant === variant));
      }
      return prev.map((i) => (i.id === id && i.variant === variant ? { ...i, qty: i.qty - 1 } : i));
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCartReservation(null);
  }, []);

  const holdCartReservation = useCallback(() => {
    if (cart.length === 0) return;
    const now = Date.now();
    setCartReservation((prev) => ({
      id: prev?.id ?? `resv_${now.toString(36)}`,
      items: cart,
      createdAt: prev?.createdAt ?? new Date(now).toISOString(),
      expiresAt: new Date(now + CART_RESERVE_MINUTES * 60 * 1000).toISOString(),
    }));
  }, [cart]);

  const releaseCartReservation = useCallback(() => setCartReservation(null), []);

  useEffect(() => {
    if (!cartReservation) return;
    const interval = setInterval(() => {
      setCartReservation((prev) => {
        if (!prev) return prev;
        return Date.now() >= new Date(prev.expiresAt).getTime() ? null : prev;
      });
    }, 15000);
    return () => clearInterval(interval);
  }, [cartReservation]);

  const cartSubtotalUsd = Math.round(cart.reduce((s, i) => s + i.price.usd * i.qty, 0) * 100) / 100;

  const reservationMinutesLeft = cartReservation
    ? Math.max(0, Math.round((new Date(cartReservation.expiresAt).getTime() - Date.now()) / 60000))
    : 0;

  const applyBundleToCart = useCallback(
    (suggestion: BundleSuggestion) => {
      suggestion.items.forEach((item) => addToCart(item));
      holdCartReservation();
    },
    [addToCart, holdCartReservation]
  );

  const startGroupBuy = useCallback((participants: number) => {
    const count = Math.max(2, Math.min(10, Math.round(participants)));
    const base = 100;
    const discounted = calculateGroupBuyDiscount(count, base);
    const pct = Math.round(((base - discounted) / base) * 100 * 100) / 100;
    setGroupBuy({ active: true, participants: count, discountPct: pct });
  }, []);

  const endGroupBuy = useCallback(() => {
    setGroupBuy({ active: false, participants: 1, discountPct: 0 });
  }, []);

  const groupBuyTotalUsd =
    groupBuy.active && groupBuy.discountPct > 0
      ? Math.round(cartSubtotalUsd * (1 - groupBuy.discountPct / 100) * 100) / 100
      : cartSubtotalUsd;
  const groupBuySavingsUsd = Math.round((cartSubtotalUsd - groupBuyTotalUsd) * 100) / 100;

  const bundleSuggestions = useMemo((): BundleSuggestion[] => {
    if (cart.length === 0) return [];
    const suggestions: BundleSuggestion[] = [];
    const modes = Array.from(new Set(cart.map((i) => i.mode)));

    const truck = createDeliveryBundle(
      cart.map((i) => ({
        id: i.id,
        name: i.name,
        weightKg: Math.max(0.2, Math.round(i.qty * 0.5 * 100) / 100),
        priceUsd: i.price.usd * i.qty,
        mode: 'shop',
        vendorId: i.vendor,
      })),
      'shop'
    );
    suggestions.push({
      id: `bundle_truck_${cart.length}_${modes.join('')}`,
      title: 'Fill the Truck',
      description: `Bundle ${cart.length} item(s) into one ${truck.recommendedVehicle.name} run and pay one consolidated delivery price.`,
      mode: 'shop',
      baseTotalUsd: truck.basePrice,
      bundleTotalUsd: truck.totalPrice,
      savingsUsd: Math.max(0, Math.round((truck.basePrice - truck.totalPrice) * 100) / 100),
      savingsPct: truck.savingsPct,
      items: cart,
    });

    if (modes.includes('eat') && modes.includes('ride')) {
      const base = cartSubtotalUsd;
      suggestions.push({
        id: 'bundle_social_combo',
        title: 'Social Combo (Ride + Eat)',
        description: 'Pair your ride to the restaurant with the meal — save $3 on the bundle.',
        mode: 'eat',
        baseTotalUsd: base,
        bundleTotalUsd: Math.max(0, Math.round((base - 3) * 100) / 100),
        savingsUsd: 3,
        savingsPct: base > 0 ? Math.round((3 / base) * 100 * 100) / 100 : 0,
        items: cart,
      });
    }

    if (modes.length > 1) {
      const base = cartSubtotalUsd;
      suggestions.push({
        id: 'bundle_one_trip',
        title: 'One-Drop Trip',
        description: `Consolidate ${modes.length} service types into a single drop-off and one shared delivery fee.`,
        mode: 'errands',
        baseTotalUsd: base,
        bundleTotalUsd: Math.max(0, Math.round((base - 1.5) * 100) / 100),
        savingsUsd: 1.5,
        savingsPct: base > 0 ? Math.round((1.5 / base) * 100 * 100) / 100 : 0,
        items: cart,
      });
    }
    return suggestions;
  }, [cart, cartSubtotalUsd]);

  const splitOrderPayment = useCallback(
    (orderId: string, splits: BillSplitEntry[]): boolean => {
      const tx = orderEscrows[orderId];
      if (!tx) return false;
      const next = splitEscrow(
        tx,
        splits.map((s) => ({ payeeId: s.payeeId, amount: s.amount }))
      );
      setOrderEscrows((prev) => ({ ...prev, [orderId]: next }));
      return true;
    },
    [orderEscrows]
  );

  const dispatchCandidates = useCallback(
    (requestId: string, mode: Mode, excludeDriverId?: string): DispatchCandidate[] => {
      const pool = DISPATCHABLE_DRIVERS.filter((d) => d.available && d.id !== excludeDriverId);
      if (pool.length === 0) return [];
      const matches = matchRideDrivers(
        { lat: -17.8312, lng: 31.0332 },
        pool.map((d) => ({
          id: d.id,
          name: d.name,
          rating: d.rating,
          vehicle: d.vehicle,
          lat: d.lat,
          lng: d.lng,
          available: d.available,
          totalRides: d.totalRides,
          responseTimeMin: d.responseTimeMin,
        })),
        10
      );
      return matches.map((m) => ({
        providerId: m.providerId,
        name: m.name,
        rating: m.rating,
        vehicle: m.vehicle,
        distanceKm: m.distanceKm,
        etaMinutes: m.etaMinutes,
        score: m.score,
      }));
    },
    []
  );

  const dispatchForRequest = useCallback(
    (requestId: string, mode: Mode, excludeDriverId?: string): DispatchResult => {
      const pool = DISPATCHABLE_DRIVERS.filter((d) => d.available && d.id !== excludeDriverId);
      const noMatch: DispatchResult = {
        requestId,
        mode,
        status: 'no_match',
        candidate: null,
        at: new Date().toISOString(),
        reason: excludeDriverId
          ? 'Hot-swap: no other driver available'
          : 'No available drivers within range',
      };
      if (pool.length === 0) {
        setDispatchLog((prev) => [noMatch, ...prev].slice(0, 20));
        enqueueSync(`dispatch_nomatch:${requestId}`, 'critical', requestId);
        publishRtEvent({
          kind: 'dispatch.assigned',
          entityType: 'dispatch',
          entityId: requestId,
          title: 'No driver match',
          detail: `${mode} request ${requestId}: ${noMatch.reason}`,
          tone: 'warning',
        });
        return noMatch;
      }
      const best = dispatchCandidates(requestId, mode, excludeDriverId)[0];
      const result: DispatchResult = {
        requestId,
        mode,
        status: best ? 'assigned' : 'no_match',
        candidate: best ?? null,
        at: new Date().toISOString(),
        reason: excludeDriverId ? 'Hot-swap re-dispatch' : 'Algorithmic dispatch',
      };
      setDispatchLog((prev) => [result, ...prev].slice(0, 20));
      enqueueSync(
        `dispatch:${result.status}:${requestId}`,
        result.status === 'assigned' ? 'critical' : 'batch',
        requestId
      );
      publishRtEvent({
        kind: 'dispatch.assigned',
        entityType: 'dispatch',
        entityId: requestId,
        title:
          result.status === 'assigned'
            ? `Driver assigned: ${result.candidate?.name}`
            : 'Dispatch: no match',
        detail: `${mode} · ${result.reason ?? ''}${result.candidate ? ` · ${result.candidate.etaMinutes} min ETA` : ''}`,
        tone: result.status === 'assigned' ? 'success' : 'warning',
      });
      return result;
    },
    [dispatchCandidates, enqueueSync, publishRtEvent]
  );

  const hotSwap = useCallback(
    (orderId: string, mode: Mode, reason: string): DispatchResult | null => {
      const currentDriver = mode === 'ride' ? activeRide?.driver?.name : undefined;
      const excludeId = currentDriver
        ? DISPATCHABLE_DRIVERS.find((d) => d.name === currentDriver)?.id
        : undefined;
      const next = dispatchForRequest(orderId, mode, excludeId);
      if (!next.candidate) return next;
      const candidate = next.candidate;

      if (mode === 'ride') {
        setActiveRide((prev) =>
          prev
            ? {
                ...prev,
                driver: {
                  ...DRIVER_IDENTITY,
                  name: candidate.name,
                  initials: candidate.name
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase(),
                  vehicle: candidate.vehicle,
                },
              }
            : prev
        );
      }
      setOrderHistory((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, provider: `Driver: ${candidate.name}` } : o))
      );
      setHotSwapLog((prev) =>
        [
          {
            id: `swap_${Date.now().toString(36)}`,
            orderId,
            mode,
            from: currentDriver ?? 'unassigned',
            to: candidate.name,
            reason,
            at: new Date().toISOString(),
          },
          ...prev,
        ].slice(0, 20)
      );
      publishRtEvent({
        kind: 'dispatch.hot_swap',
        entityType: 'dispatch',
        entityId: orderId,
        title: `Hot-swap: ${candidate.name}`,
        detail: `${currentDriver ?? 'Unassigned'} → ${candidate.name} · ${reason}`,
        tone: 'info',
      });
      return next;
    },
    [activeRide, dispatchForRequest, publishRtEvent]
  );

  const breakdownForActiveRide = useCallback(
    (reason: string): DispatchResult | null => {
      if (!activeRide) return null;
      return hotSwap(activeRide.id, 'ride', reason);
    },
    [activeRide, hotSwap]
  );

  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setSyncQueue((prev) => {
        let changed = false;
        const next = prev.map((e) => {
          if (e.synced) return e;
          const age = now - new Date(e.at).getTime();
          const due =
            e.tier === 'critical' ||
            (e.tier === 'batch' && age >= 15000) ||
            (e.tier === 'queued' && age >= 30000);
          if (!due) return e;
          changed = true;
          return { ...e, synced: true };
        });
        return changed ? next : prev;
      });
      setLastSyncAt((prev) => ({
        critical: Date.now(),
        batch: Date.now(),
        queued: Date.now(),
      }));
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const recalculateEta = useCallback(
    (orderId: string, mode: Mode): number => {
      const distanceKm = mode === 'ride' && activeRide ? activeRide.distanceKm : 4.5;
      const etaMinutes = Math.max(3, Math.round((distanceKm / 32) * 60));
      enqueueSync(`eta_recalc:${orderId}`, 'critical', orderId);
      return etaMinutes;
    },
    [activeRide, enqueueSync]
  );

  const reportDriverProximity = useCallback(
    (distanceM: number) => {
      const near = distanceM <= 500;
      setGeofence((prev) => ({
        active: true,
        nearPickup: near,
        lastDistanceM: distanceM,
        alerted: prev.alerted || near,
      }));
      if (near) enqueueSync('driver_near_pickup', 'critical', 'geofence');
    },
    [enqueueSync]
  );

  const autoCompensateDelay = useCallback(
    (orderId: string, mode: Mode, delayMinutes: number): number => {
      if (delayMinutes < 10) {
        enqueueSync(`delay_check:${orderId}`, 'batch', orderId);
        return 0;
      }
      const amountUsd = Math.min(5, Math.round(delayMinutes * 0.5));
      const credit: GoodwillCredit = {
        id: `goodwill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        orderId,
        amountUsd,
        reason: `Auto-compensation: ${mode} delivery delayed by ${delayMinutes} min`,
        at: new Date().toISOString(),
      };
      setGoodwillCredits((prev) => [credit, ...prev].slice(0, 30));
      enqueueSync(`goodwill:${orderId}`, 'critical', orderId);
      publishRtEvent({
        kind: 'safety.goodwill',
        entityType: 'safety',
        entityId: orderId,
        title: `Goodwill credit $${amountUsd.toFixed(2)}`,
        detail: credit.reason,
        tone: 'success',
      });
      return amountUsd;
    },
    [enqueueSync, publishRtEvent]
  );

  const triggerSos = useCallback(
    (scope: string, context: string): SosAlert => {
      const alert: SosAlert = {
        id: `sos-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        scope,
        context,
        status: 'active',
        at: new Date().toISOString(),
      };
      setSosAlerts((prev) => [alert, ...prev].slice(0, 30));
      enqueueSync(`sos:${scope}`, 'critical', alert.id);
      publishRtEvent({
        kind: 'safety.sos',
        entityType: 'safety',
        entityId: alert.id,
        title: `SOS raised · ${scope}`,
        detail: context,
        tone: 'danger',
      });
      return alert;
    },
    [enqueueSync, publishRtEvent]
  );

  const resolveSos = useCallback(
    (id: string) => {
      setSosAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'resolved' } : a)));
      publishRtEvent({
        kind: 'safety.sos_resolved',
        entityType: 'safety',
        entityId: id,
        title: 'SOS resolved',
        detail: 'Alert marked resolved',
        tone: 'success',
      });
    },
    [publishRtEvent]
  );

  const toggleAvoidRoad = useCallback((road: string) => {
    setAvoidedRoads((prev) =>
      prev.includes(road) ? prev.filter((r) => r !== road) : [...prev, road]
    );
  }, []);

  const completePickTask = useCallback(
    (taskId: string) => {
      setPickQueue((prev) => prev.map((t) => (t.id === taskId ? { ...t, done: true } : t)));
      enqueueSync(`pick_done:${taskId}`, 'batch', taskId);
    },
    [enqueueSync]
  );

  const completePickBatch = useCallback(
    (batchId: string) => {
      setPickBatches((prev) => prev.map((b) => (b.id === batchId ? { ...b, done: true } : b)));
      setPickQueue((prev) => prev.map((t) => (t.batchId === batchId ? { ...t, done: true } : t)));
      enqueueSync(`batch_done:${batchId}`, 'critical', batchId);
      publishRtEvent({
        kind: 'pick.batch_done',
        entityType: 'order',
        entityId: batchId,
        title: `Batch ${batchId} picked`,
        detail: 'All items picked — ready for dispatch',
        tone: 'success',
      });
    },
    [enqueueSync, publishRtEvent]
  );

  const toggleChecklistStep = useCallback(
    (taskId: string, index: number) => {
      setTaskChecklists((prev) => {
        const list = prev[taskId];
        if (!list) return prev;
        const steps = list.steps.map((st, i) => (i === index ? { ...st, done: !st.done } : st));
        return { ...prev, [taskId]: { ...list, steps, updatedAt: new Date().toISOString() } };
      });
      enqueueSync(`checklist:${taskId}`, 'batch', taskId);
    },
    [enqueueSync]
  );

  const toggleGuardianMode = useCallback(() => {
    setGuardianMode((prev) => ({ ...prev, active: !prev.active }));
    enqueueSync('guardian_toggle', 'critical', 'guardian');
  }, [enqueueSync]);

  const bumpWorkerActivity = useCallback(
    (hour: number) => {
      const day = new Date().getDay();
      setPerformanceGrid((prev) => {
        const cell = prev.find((c) => c.day === day && c.hour === hour);
        if (!cell) return [...prev, { day, hour, intensity: 1 }];
        return prev.map((c) =>
          c.day === day && c.hour === hour ? { ...c, intensity: Math.min(3, c.intensity + 1) } : c
        );
      });
      enqueueSync('worker_activity', 'queued');
    },
    [enqueueSync]
  );

  const placeOrder = useCallback(
    (order: Omit<CurrentOrder, 'id' | 'createdAt'>): string => {
      const id = generateOrderId();
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
      const timeStr = now.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const createdAt = `${dateStr}, ${timeStr}`;
      const firstItem = order.items[0];
      const modes = Array.from(new Set(order.items.map((i) => i.mode)));
      const isMixed = modes.length > 1;
      const isEat = firstItem?.mode === 'eat';
      const placedEvent = isEat
        ? createEatOrderEvent(id, 'eat.order_placed', {
            total: order.total,
            items: order.items.length,
            fulfillmentMode: order.fulfillmentMode,
          })
        : undefined;
      const entry: OrderHistoryEntry = {
        id,
        mode: firstItem?.mode ?? 'shop',
        title: isMixed
          ? `${order.items.length} items from ${modes
              .map((m) => m.charAt(0).toUpperCase() + m.slice(1))
              .join(' + ')}`
          : order.items
              .map((i) => i.name)
              .slice(0, 2)
              .join(', '),
        amount: `$${order.total.toFixed(2)}`,
        date: createdAt,
        provider: isMixed ? 'Multiple vendors' : (firstItem?.vendor ?? 'Tiendesei'),
        status: 'pending',
        eta: isEat ? EAT_STAGE_LABEL.placed : ORDER_STAGE_LABEL.pending,
        stageSeconds: isEat ? eatStageDurationSeconds('placed') : stageDurationFor('pending'),
        placedAt: now.toISOString(),
        fulfillmentMode: order.fulfillmentMode,
        ...(isEat
          ? {
              eatStage: 'placed' as const,
              dietaryAcknowledged: order.dietaryAcknowledged,
              eventIds: placedEvent ? [placedEvent.id] : [],
            }
          : {}),
      };
      setOrderHistory((prev) => [entry, ...prev]);
      if (placedEvent) setEatEventLog((prev) => [placedEvent, ...prev]);
      setCurrentOrder({
        ...order,
        id,
        createdAt,
      });
      applyOrderToStock(order.items);
      enqueueSync(`order_placed:${id}`, isEat || isMixed ? 'critical' : 'batch', id);
      publishRtEvent({
        kind: 'order.placed',
        entityType: 'order',
        entityId: id,
        title: isMixed ? 'Mixed-order placed' : `${firstItem?.mode ?? 'shop'} order placed`,
        detail: `${order.items.reduce((n, i) => n + i.qty, 0)} items · $${order.total.toFixed(2)} · ${entry.fulfillmentMode ?? 'delivery'}`,
        tone: 'success',
      });
      return id;
    },
    [applyOrderToStock, enqueueSync, publishRtEvent]
  );

  const clearOrder = useCallback(() => setCurrentOrder(null), []);

  const updateOrderStatus = useCallback((id: string, status: OrderLifecycleStatus) => {
    setOrderHistory((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              status,
              eta: ORDER_STAGE_LABEL[status],
              stageSeconds: stageDurationFor(status),
            }
          : o
      )
    );
  }, []);

  const updateEatStage = useCallback(
    (id: string, stage: EatStage) => {
      const order = orderHistory.find((o) => o.id === id);
      if (!order) return;
      const isPickup = currentOrder?.id === id ? currentOrder.fulfillmentMode === 'pickup' : false;
      const events: EatOrderEvent[] = [createEatOrderEvent(id, EAT_STAGE_EVENT[stage])];
      if (stage === 'ready' && !isPickup) {
        events.push(createEatOrderEvent(id, 'eat.driver_assigned', { rider: 'Tinashe M.' }));
      }
      setEatEventLog((prev) => [...[...events].reverse(), ...prev]);
      setOrderHistory((prev) =>
        prev.map((o) =>
          o.id === id
            ? {
                ...o,
                eatStage: stage,
                status: eatStageToStatus(stage),
                eta: EAT_STAGE_LABEL[stage],
                stageSeconds: stage === 'delivered' ? undefined : eatStageDurationSeconds(stage),
                eventIds: [...(o.eventIds ?? []), ...events.map((e) => e.id)],
              }
            : o
        )
      );
      if ((stage === 'picked_up' && isPickup) || (stage === 'delivered' && !isPickup)) {
        releaseOrderEscrow(id);
      }
      enqueueSync(`eat_stage:${id}:${stage}`, 'critical', id);
      publishRtEvent({
        kind: 'eat.stage',
        entityType: 'order',
        entityId: id,
        title: `Kitchen: ${EAT_STAGE_LABEL[stage]}`,
        detail: `Order ${id} · ${stage === 'delivered' ? 'handed over — escrow released' : stage === 'ready' && !isPickup ? 'assigned to Tinashe M.' : ''}`,
        tone: stage === 'delivered' ? 'success' : 'info',
      });
    },
    [orderHistory, currentOrder, releaseOrderEscrow, enqueueSync, publishRtEvent]
  );

  const setHotBagVerified = useCallback(
    (id: string, verified: boolean) => {
      if (verified) {
        setOrderHistory((prev) =>
          prev.map((o) => (o.id === id ? { ...o, hotBagVerified: true } : o))
        );
        return;
      }
      const refunded = refundOrderEscrow(id, 0.3, 'Cold food / no hot-bag proof');
      setOrderHistory((prev) =>
        prev.map((o) =>
          o.id === id
            ? {
                ...o,
                hotBagVerified: false,
                status: 'disputed' as const,
                refundAmount: refunded,
                refundReason: 'Cold food / no hot-bag proof',
              }
            : o
        )
      );
      setEatEventLog((prev) => [
        createEatOrderEvent(id, 'eat.cold_food_dispute', { refundPct: 0.3, refundUsd: refunded }),
        ...prev,
      ]);
    },
    [refundOrderEscrow]
  );

  const acknowledgeDietary = useCallback((id: string, acknowledged: boolean) => {
    setOrderHistory((prev) =>
      prev.map((o) => (o.id === id ? { ...o, dietaryAcknowledged: acknowledged } : o))
    );
    if (acknowledged) {
      setEatEventLog((prev) => [createEatOrderEvent(id, 'eat.dietary_acknowledged'), ...prev]);
    }
  }, []);

  const reportDietaryViolation = useCallback(
    (id: string) => {
      const refunded = refundOrderEscrow(id, 1, 'Dietary violation');
      setOrderHistory((prev) =>
        prev.map((o) =>
          o.id === id
            ? {
                ...o,
                status: 'disputed' as const,
                refundAmount: refunded,
                refundReason: 'Dietary violation — full refund',
              }
            : o
        )
      );
      setEatEventLog((prev) => [
        createEatOrderEvent(id, 'eat.cold_food_dispute', {
          dietaryViolation: true,
          refundUsd: refunded,
        }),
        ...prev,
      ]);
    },
    [refundOrderEscrow]
  );

  const markPrepDelayed = useCallback((id: string, delayed: boolean) => {
    setOrderHistory((prev) => prev.map((o) => (o.id === id ? { ...o, prepDelayed: delayed } : o)));
  }, []);

  const toggleFlashDeal = useCallback((id: string) => {
    setFlashDeals((prev) => prev.map((d) => (d.id === id ? { ...d, active: !d.active } : d)));
  }, []);

  const toggleMenuItemAvailability = useCallback((id: string) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, available: !item.available } : item))
    );
  }, []);

  const [fleetWorkers, setFleetWorkers] = useState<FleetWorker[]>(INITIAL_FLEET_WORKERS);
  const [fleetVehicles] = useState<FleetVehicle[]>(INITIAL_FLEET_VEHICLES);
  const [fleetAttendance] = useState<FleetAttendance[]>(INITIAL_FLEET_ATTENDANCE);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(INITIAL_SUPPORT_TICKETS);
  const [supportAgents] = useState<SupportAgent[]>(INITIAL_SUPPORT_AGENTS);
  const [supportCsat] = useState(4.7);
  const [ucpMerchants, setUcpMerchants] = useState<UCPMerchant[]>(INITIAL_UCP_MERCHANTS);
  const [ucpSyncErrors, setUcpSyncErrors] = useState<UCPSyncError[]>(INITIAL_UCP_SYNC_ERRORS);
  const [ucpGmvUsd] = useState(320000);
  const [lastUcpSyncAt, setLastUcpSyncAt] = useState<string | null>(null);
  const [driverProfile, setDriverProfile] = useState<DriverProfile>(SEED_DRIVER_PROFILE);
  const [driverChallenges, setDriverChallenges] = useState<Challenge[]>(() =>
    generateDailyChallenges(SEED_DRIVER_PROFILE)
  );
  const [whiteLabelConfig, setWhiteLabelConfig] = useState<WhiteLabelConfig>(() =>
    createWhiteLabelConfig('partner_tnd_001', 'Tiendesei ZW')
  );

  const addFleetWorker = useCallback((worker: Omit<FleetWorker, 'id'>) => {
    setFleetWorkers((prev) => [
      ...prev,
      { ...worker, id: `w-${String(prev.length + 1).padStart(3, '0')}` },
    ]);
  }, []);

  const claimDriverChallenge = useCallback(
    (challengeId: string) => {
      const challenge = driverChallenges.find((c) => c.challengeId === challengeId);
      if (!challenge || challenge.status !== 'completed') return null;
      const copy = { ...challenge };
      const reward = claimChallengeReward(copy);
      const result =
        reward.xpAwarded > 0 || reward.cashAwarded > 0
          ? { xp: reward.xpAwarded, cash: reward.cashAwarded }
          : null;
      if (result) {
        setDriverChallenges((prev) => prev.map((c) => (c.challengeId === challengeId ? copy : c)));
        setDriverProfile((prev) => ({
          ...prev,
          xp: prev.xp + result.xp,
          totalEarnings: prev.totalEarnings + result.cash,
          completedChallenges: prev.completedChallenges + 1,
        }));
      }
      return result;
    },
    [driverChallenges]
  );

  const advanceDriverChallenge = useCallback((challengeId: string, increment: number) => {
    setDriverChallenges((prev) =>
      prev.map((c) => {
        if (c.challengeId !== challengeId) return c;
        const copy = { ...c };
        copy.progress = Math.min(copy.target, copy.progress + increment);
        if (copy.progress >= copy.target && copy.status === 'active') copy.status = 'completed';
        return copy;
      })
    );
  }, []);

  const updateSupportTicket = useCallback((ticketId: string, patch: Partial<SupportTicket>) => {
    setSupportTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, ...patch } : t)));
  }, []);

  const runUcpSync = useCallback(() => {
    setUcpSyncErrors([]);
    setLastUcpSyncAt(new Date().toISOString());
  }, []);

  const updateUcpMerchant = useCallback((merchantId: string, patch: Partial<UCPMerchant>) => {
    setUcpMerchants((prev) => prev.map((m) => (m.id === merchantId ? { ...m, ...patch } : m)));
  }, []);

  const payWorker = useCallback(
    (entryId: string) => {
      setWorkerPayroll((prev) =>
        prev.map((e) =>
          e.id === entryId && e.status === 'pending'
            ? { ...e, status: 'paid' as const, paidAt: new Date().toISOString() }
            : e
        )
      );
      const entry = workerPayroll.find((e) => e.id === entryId);
      if (entry && entry.status === 'pending') {
        setOwnerWallet((prev) => ({
          usd: Math.round((prev.usd - entry.amountUsd) * 100) / 100,
        }));
      }
    },
    [workerPayroll]
  );

  const payAllWorkers = useCallback(() => {
    const pendingTotal = workerPayroll
      .filter((e) => e.status === 'pending')
      .reduce((sum, e) => sum + e.amountUsd, 0);
    if (pendingTotal <= 0) return;
    const now = new Date().toISOString();
    setWorkerPayroll((prev) =>
      prev.map((e) => (e.status === 'pending' ? { ...e, status: 'paid' as const, paidAt: now } : e))
    );
    setOwnerWallet((prev) => ({
      usd: Math.round((prev.usd - pendingTotal) * 100) / 100,
    }));
  }, [workerPayroll]);

  const cancelOrder = useCallback(
    (id: string) => {
      const order = orderHistory.find((o) => o.id === id);
      if (order?.mode === 'eat' && order.eatStage && order.eatStage !== 'delivered') {
        const tx = orderEscrows[id];
        if (tx && tx.status === 'held') {
          refundOrderEscrow(id, 1, 'Order canceled before completion');
        }
      }
      updateOrderStatus(id, 'canceled');
    },
    [orderHistory, orderEscrows, refundOrderEscrow, updateOrderStatus]
  );

  const disputeOrder = useCallback(
    (id: string) => updateOrderStatus(id, 'disputed'),
    [updateOrderStatus]
  );

  const rateOrder = useCallback((id: string, rating: number, review?: string) => {
    setOrderHistory((prev) => prev.map((o) => (o.id === id ? { ...o, rating, review } : o)));
  }, []);

  const sendChatMessage = useCallback((threadId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const msg: ChatMessageItem = {
      id: `CM-${Date.now()}`,
      threadId,
      senderId: currentUser.id,
      senderName: 'You',
      text: trimmed,
      timestamp: new Date().toISOString(),
      read: true,
    };
    setChatMessages((prev) => [...prev, msg]);
    setChatThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, lastMessage: trimmed, timestamp: 'Now' } : t))
    );
  }, []);

  const markThreadRead = useCallback((threadId: string) => {
    setChatThreads((prev) => prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t)));
    setChatMessages((prev) =>
      prev.map((m) => (m.threadId === threadId ? { ...m, read: true } : m))
    );
  }, []);

  const pushChatReply = useCallback((threadId: string, text: string) => {
    const thread = chatThreadsRef.current.find((t) => t.id === threadId);
    const msg: ChatMessageItem = {
      id: `CM-${Date.now()}-r`,
      threadId,
      senderId: thread?.name ?? 'Support',
      senderName: thread?.name ?? 'Support',
      text,
      timestamp: new Date().toISOString(),
      read: false,
    };
    setChatMessages((prev) => [...prev, msg]);
    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? { ...t, lastMessage: text, timestamp: 'Now', unreadCount: t.unreadCount + 1 }
          : t
      )
    );
  }, []);

  // Auto-advance active order lifecycle (simulated provider updates)
  useEffect(() => {
    const timer = setInterval(() => {
      const genericUpdates: { id: string; status: OrderLifecycleStatus }[] = [];
      const eatAdvances: { id: string; stage: EatStage }[] = [];
      orderHistory.forEach((o) => {
        if (o.mode === 'ride') return;
        if (!ACTIVE_ORDER_STATUSES.includes(o.status)) return;
        const remaining = (o.stageSeconds ?? 1) - 5;
        if (remaining > 0) {
          genericUpdates.push({ id: o.id, status: o.status });
        } else if (o.mode === 'eat' && o.eatStage) {
          const nxt = nextEatStage(o.eatStage);
          if (nxt) eatAdvances.push({ id: o.id, stage: nxt });
        } else {
          genericUpdates.push({ id: o.id, status: nextOrderStatus(o.status) ?? 'completed' });
        }
      });
      if (genericUpdates.length > 0) {
        setOrderHistory((prev) =>
          prev.map((o) => {
            const u = genericUpdates.find((g) => g.id === o.id);
            if (!u) return o;
            const remaining = Math.max(0, (o.stageSeconds ?? 1) - 5);
            if (u.status === o.status) {
              return { ...o, stageSeconds: remaining };
            }
            if (u.status === 'completed') {
              return {
                ...o,
                status: 'completed' as const,
                stageSeconds: undefined,
                eta: ORDER_STAGE_LABEL.completed,
              };
            }
            return {
              ...o,
              status: u.status,
              stageSeconds: stageDurationFor(u.status),
              eta: ORDER_STAGE_LABEL[u.status],
            };
          })
        );
      }
      eatAdvances.forEach((a) => updateEatStage(a.id, a.stage));
    }, 5000);
    return () => clearInterval(timer);
  }, [orderHistory, updateEatStage]);

  // Keep live chat threads in sync with active ride + active orders
  useEffect(() => {
    setChatThreads((prev) => {
      let next = prev;
      let changed = false;
      if (activeRide?.driver) {
        const id = `ride_${activeRide.id}`;
        if (!next.some((t) => t.id === id)) {
          changed = true;
          next = [
            {
              id,
              name: activeRide.driver.name,
              lastMessage: 'I have arrived at your pickup location.',
              timestamp: 'Now',
              unreadCount: 1,
              mode: 'ride' as const,
              rideId: activeRide.id,
              live: true,
            },
            ...next,
          ];
        }
      }
      const activeOrders = orderHistory.filter(
        (o) => o.mode !== 'ride' && ACTIVE_ORDER_STATUSES.includes(o.status)
      );
      for (const o of activeOrders) {
        const id = `order_${o.id}`;
        if (!next.some((t) => t.id === id)) {
          changed = true;
          next = [
            {
              id,
              name: o.provider,
              lastMessage: `Update: your ${o.title} order is ${ORDER_STAGE_LABEL[o.status].toLowerCase()}`,
              timestamp: 'Now',
              unreadCount: 1,
              mode: o.mode,
              orderId: o.id,
              live: true,
            },
            ...next,
          ];
        }
      }
      return changed ? next : prev;
    });
  }, [activeRide, orderHistory]);

  // Simulated incoming replies on live threads
  useEffect(() => {
    const timer = setInterval(() => {
      const list = chatThreadsRef.current;
      const candidates = list.filter((t) => t.live || t.unreadCount === 0);
      if (candidates.length === 0) return;
      const target = candidates[Math.floor(Math.random() * candidates.length)];
      const lines = SIMULATED_REPLIES[target.mode] ?? SIMULATED_REPLIES.person;
      const text = lines[Math.floor(Math.random() * lines.length)];
      const msg: ChatMessageItem = {
        id: `CM-${Date.now()}-auto`,
        threadId: target.id,
        senderId: target.name,
        senderName: target.name,
        text,
        timestamp: new Date().toISOString(),
        read: false,
      };
      setChatMessages((prev) => [...prev, msg]);
      setChatThreads((prev) =>
        prev.map((t) =>
          t.id === target.id
            ? { ...t, lastMessage: text, timestamp: 'Now', unreadCount: t.unreadCount + 1 }
            : t
        )
      );
    }, 20000);
    return () => clearInterval(timer);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  // UI Trinity event bus
  const listenersRef = useRef<Map<TrinityEventType, Set<(event: TrinityEvent) => void>>>(new Map());
  const emit = useCallback((event: TrinityEvent) => {
    const handlers = listenersRef.current.get(event.type);
    if (handlers) handlers.forEach((fn) => fn(event));
  }, []);
  const subscribe = useCallback(
    (eventType: TrinityEventType, handler: (event: TrinityEvent) => void): (() => void) => {
      if (!listenersRef.current.has(eventType)) listenersRef.current.set(eventType, new Set());
      listenersRef.current.get(eventType)!.add(handler);
      return () => {
        listenersRef.current.get(eventType)?.delete(handler);
      };
    },
    []
  );

  // Master Order state
  const [masterOrders, setMasterOrders] = useState<MasterOrder[]>([]);
  const addMasterOrder = useCallback(
    (order: MasterOrder) => {
      setMasterOrders((prev) => [...prev, order]);
      emit({ type: 'order:placed', payload: { masterId: order.masterId }, timestamp: Date.now() });
    },
    [emit]
  );
  const updateMasterOrderLeg = useCallback(
    (masterId: string, legId: string, updates: Partial<MasterOrderLeg>) => {
      setMasterOrders((prev) =>
        prev.map((mo) =>
          mo.masterId === masterId
            ? { ...mo, legs: mo.legs.map((l) => (l.legId === legId ? { ...l, ...updates } : l)) }
            : mo
        )
      );
      emit({ type: 'order:status', payload: { masterId, legId }, timestamp: Date.now() });
    },
    [emit]
  );

  // ── Trinity bus wiring: emit on real transitions + keep master orders and live feed in sync ──
  const orderHistoryRef = useRef(orderHistory);
  useEffect(() => {
    orderHistoryRef.current = orderHistory;
  }, [orderHistory]);

  const busSeededRef = useRef(false);
  const lastOrderStatusRef = useRef<Record<string, string>>({});

  useEffect(() => {
    if (!busSeededRef.current) {
      busSeededRef.current = true;
      orderHistory.forEach((o) => {
        lastOrderStatusRef.current[o.id] = o.status;
      });
      return;
    }
    orderHistory.forEach((o) => {
      const prev = lastOrderStatusRef.current[o.id];
      if (prev === undefined) {
        lastOrderStatusRef.current[o.id] = o.status;
        emit({
          type: 'order:placed',
          payload: { orderId: o.id, mode: o.mode, title: o.title, amount: o.amount },
          timestamp: Date.now(),
        });
      } else if (prev !== o.status) {
        lastOrderStatusRef.current[o.id] = o.status;
        emit({
          type: 'order:status',
          payload: { orderId: o.id, mode: o.mode, title: o.title, from: prev, to: o.status },
          timestamp: Date.now(),
        });
      }
    });
    for (const id of Object.keys(lastOrderStatusRef.current)) {
      if (!orderHistory.some((o) => o.id === id)) delete lastOrderStatusRef.current[id];
    }
  }, [orderHistory, emit]);

  const errandBusSeededRef = useRef(false);
  const lastErrandStatusRef = useRef<Record<string, string>>({});

  useEffect(() => {
    if (!errandBusSeededRef.current) {
      errandBusSeededRef.current = true;
      errandsTasks.forEach((t) => {
        lastErrandStatusRef.current[t.id] = t.status;
      });
      return;
    }
    errandsTasks.forEach((t) => {
      const prev = lastErrandStatusRef.current[t.id];
      lastErrandStatusRef.current[t.id] = t.status;
      if (prev !== undefined && prev !== t.status) {
        emit({
          type: 'order:status',
          payload: {
            orderId: t.id,
            mode: 'errands',
            title: t.serviceName,
            from: prev,
            to: t.status,
          },
          timestamp: Date.now(),
        });
      }
    });
    for (const id of Object.keys(lastErrandStatusRef.current)) {
      if (!errandsTasks.some((t) => t.id === id)) delete lastErrandStatusRef.current[id];
    }
  }, [errandsTasks, emit]);

  const prevModeRef = useRef<Mode | null>(null);

  useEffect(() => {
    if (prevModeRef.current !== null && prevModeRef.current !== activeMode) {
      emit({
        type: 'mode:switch',
        payload: { from: prevModeRef.current, to: activeMode },
        timestamp: Date.now(),
      });
    }
    prevModeRef.current = activeMode;
  }, [activeMode, emit]);

  useEffect(() => {
    const unsubPlaced = subscribe('order:placed', (event) => {
      const order = orderHistoryRef.current.find((o) => o.id === event.payload.orderId);
      if (!order) return;
      setMasterOrders((prev) => {
        if (prev.some((mo) => mo.masterId === order.id)) return prev;
        const amount = parseFloat(String(order.amount).replace(/[^0-9.]/g, '')) || 0;
        return [
          {
            masterId: order.id,
            userId: user.id,
            legs: [
              {
                legId: `${order.id}-leg-0`,
                type: order.mode,
                providerId: order.provider,
                providerName: order.provider,
                description: order.title,
                amount,
                status: order.status,
                created_at: order.placedAt,
              },
            ],
            totalAmount: amount,
            status:
              order.status === 'completed'
                ? 'completed'
                : order.status === 'canceled'
                  ? 'cancelled'
                  : 'active',
            escrowHold: amount,
            paymentMethod: 'card',
            created_at: order.placedAt,
            updated_at: order.placedAt,
          },
          ...prev,
        ];
      });
      publishRtEvent({
        kind: 'order.placed',
        entityType: 'order',
        entityId: order.id,
        title: `${order.title} placed`,
        detail: `Order ${order.id} · ${order.mode}`,
        tone: 'success',
      });
    });
    const unsubStatus = subscribe('order:status', (event) => {
      const order = orderHistoryRef.current.find((o) => o.id === event.payload.orderId);
      if (!order) return;
      const legId = `${order.id}-leg-0`;
      updateMasterOrderLeg(order.id, legId, {
        status: order.status,
        completed_at:
          order.status === 'completed' || order.status === 'canceled'
            ? new Date().toISOString()
            : undefined,
      });
      setMasterOrders((prev) =>
        prev.map((mo) =>
          mo.masterId === order.id
            ? {
                ...mo,
                status:
                  order.status === 'completed'
                    ? 'completed'
                    : order.status === 'canceled'
                      ? 'cancelled'
                      : 'active',
                updated_at: new Date().toISOString(),
              }
            : mo
        )
      );
      publishRtEvent({
        kind: event.payload.mode === 'ride' ? 'ride.status' : 'order.placed',
        entityType: 'order',
        entityId: order.id,
        title: `${order.title} · ${event.payload.to}`,
        detail: `${event.payload.from} → ${event.payload.to}`,
        tone: 'info',
      });
    });
    const unsubMode = subscribe('mode:switch', (event) => {
      publishRtEvent({
        kind: 'eta.recalc',
        entityType: 'system',
        title: `Mode switched to ${event.payload.to}`,
        detail: `from ${event.payload.from}`,
        tone: 'info',
      });
    });
    return () => {
      unsubPlaced();
      unsubStatus();
      unsubMode();
    };
  }, [subscribe, updateMasterOrderLeg, publishRtEvent, user.id]);

  // Driver Safety & Compliance callbacks
  const isDriverBlocked = useCallback((): boolean => {
    const latestCheck = sobrietyChecks[sobrietyChecks.length - 1] ?? null;
    if (isSobrietyBlocked(latestCheck)) return true;
    if (driverVerification?.sobrietyStatus === 'blocked') return true;
    if (
      driverVerification?.sobrietyBlockedUntil &&
      new Date(driverVerification.sobrietyBlockedUntil) > new Date()
    )
      return true;
    return isPermanentlyBanned(
      driverVerification ?? { sobrietyStatus: 'clear', sobrietyViolations: 0 }
    );
  }, [sobrietyChecks, driverVerification]);

  const getDriverBlockInfo = useCallback(() => {
    const latestCheck = sobrietyChecks[sobrietyChecks.length - 1] ?? null;
    if (isSobrietyBlocked(latestCheck)) {
      return {
        blocked: true,
        reason:
          latestCheck?.triggeredBy === 'report' ? 'Passenger report' : 'Failed sobriety check',
        blockedUntil: latestCheck?.blockedUntil,
      };
    }
    if (
      isPermanentlyBanned(driverVerification ?? { sobrietyStatus: 'clear', sobrietyViolations: 0 })
    ) {
      return { blocked: true, reason: 'Permanent ban', blockedUntil: undefined };
    }
    if (
      driverVerification?.sobrietyStatus === 'blocked' &&
      driverVerification?.sobrietyBlockedUntil
    ) {
      return {
        blocked: true,
        reason: 'Failed sobriety check',
        blockedUntil: driverVerification.sobrietyBlockedUntil,
      };
    }
    if (driverVerification?.sobrietyStatus === 'under_review') {
      return {
        blocked: true,
        reason: 'Pending investigation',
        blockedUntil: driverVerification.sobrietyBlockedUntil,
      };
    }
    return { blocked: false };
  }, [sobrietyChecks, driverVerification]);

  const initiateSobrietyCheck = useCallback((triggeredBy: SobrietyTrigger): SobrietyCheck => {
    const check: SobrietyCheck = {
      id: `SC-${Date.now().toString(36).toUpperCase()}`,
      driverId: 'usr_driver_01',
      driverName: 'Tinashe M.',
      reactionTimeMs: null,
      result: null,
      status: 'pending',
      triggeredBy,
      createdAt: new Date().toISOString(),
    };
    setSobrietyChecks((prev) => [...prev, check]);
    return check;
  }, []);

  const completeSobrietyCheck = useCallback(
    (checkId: string, reactionTimeMs: number) => {
      const { updatedCheck, result } = recordSobrietyResult(
        sobrietyChecks.find((c) => c.id === checkId) ?? {
          id: checkId,
          driverId: 'usr_driver_01',
          driverName: 'Tinashe M.',
          reactionTimeMs: null,
          result: null,
          status: 'pending',
          triggeredBy: 'random',
          createdAt: new Date().toISOString(),
        },
        reactionTimeMs
      );
      setSobrietyChecks((prev) => prev.map((c) => (c.id === checkId ? updatedCheck : c)));
      setDriverVerification((prev) => {
        if (!prev) return prev;
        if (result.passed) {
          return {
            ...prev,
            sobrietyStatus: 'clear',
            sobrietyBlockedUntil: undefined,
            lastSobrietyCheck: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            overallStatus: prev.overallStatus === 'rejected' ? 'approved' : prev.overallStatus,
          };
        }
        const violations = prev.sobrietyViolations + 1;
        const penalty = getPenaltyForViolation(violations);
        return {
          ...prev,
          sobrietyViolations: violations,
          sobrietyStatus: penalty.permanentBan ? 'blocked' : 'blocked',
          sobrietyBlockedUntil:
            penalty.blockHours > 0 ? buildBlockUntil(penalty.blockHours) : undefined,
          lastSobrietyCheck: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          overallStatus: penalty.permanentBan ? 'rejected' : 'rejected',
        };
      });
    },
    [sobrietyChecks]
  );

  const reportDriverForIntoxication = useCallback(
    (driverId: string, driverName: string, reporterName: string, reason?: string) => {
      const report = createDriverReportCheck({ driverId, driverName, reporterName, reason });
      setSobrietyChecks((prev) => [...prev, report]);
      setDriverVerification((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          sobrietyStatus: 'under_review',
          sobrietyBlockedUntil: report.blockedUntil,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const clearDriverBlock = useCallback(() => {
    setSobrietyChecks((prev) => prev.map((c) => ({ ...c, blockedUntil: undefined })));
    setDriverVerification((prev) =>
      prev
        ? {
            ...prev,
            sobrietyStatus: 'clear',
            sobrietyBlockedUntil: undefined,
            sobrietyViolations: 0,
            updatedAt: new Date().toISOString(),
            overallStatus: 'approved',
          }
        : prev
    );
  }, []);

  const penalizeDriverPermanently = useCallback(() => {
    setDriverVerification((prev) =>
      prev
        ? {
            ...prev,
            sobrietyStatus: 'blocked',
            sobrietyViolations: Math.max(prev.sobrietyViolations, 3),
            sobrietyBlockedUntil: undefined,
            updatedAt: new Date().toISOString(),
            overallStatus: 'rejected',
          }
        : prev
    );
  }, []);

  const recordSobrietyDeclaration = useCallback(() => {
    const now = new Date();
    setSobrietyDeclaration({
      id: `SD-${Date.now().toString(36).toUpperCase()}`,
      driverId: 'usr_driver_01',
      confirmed: true,
      declaredAt: now.toISOString(),
      expiresAt: getSobrietyDeclarationExpiry(now),
    });
  }, []);

  const resetSobrietyState = useCallback(() => {
    setSobrietyChecks([]);
    setSobrietyDeclaration(null);
    setDriverVerification((prev) =>
      prev
        ? {
            ...prev,
            sobrietyStatus: 'clear',
            sobrietyBlockedUntil: undefined,
            sobrietyViolations: 0,
            lastSobrietyCheck: undefined,
            updatedAt: new Date().toISOString(),
            overallStatus: 'approved',
          }
        : prev
    );
  }, []);

  // ── PRD v84.0.0 State ──
  const [subAccounts, setSubAccounts] = useState<SubAccount[]>([]);
  const [subAccountTransactions, setSubAccountTransactions] = useState<SubAccountTransaction[]>([]);
  const [triggerLogs, setTriggerLogs] = useState<TriggerLog[]>([]);
  const [deletionRequests, setDeletionRequests] = useState<AccountDeletionRequest[]>([]);
  const [deletionLogs, setDeletionLogs] = useState<DeletionLog[]>([]);
  const [activeVibe, setActiveVibe] = useState<ScreenVibe>('classic');
  const [receiptPersonalization, setReceiptPersonalization] =
    useState<ReceiptPersonalization | null>(null);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [attendance, setAttendance] = useState<AttendanceEntry[]>([]);
  const [driverAvailability, setDriverAvailability] = useState<DriverAvailabilityWindow[]>([]);
  const [taskerAvailability, setTaskerAvailability] = useState<TaskerAvailability[]>([]);
  const [giftCards, setGiftCards] = useState<GiftCard[]>([]);
  const [loyaltyAccount, setLoyaltyAccount] = useState<LoyaltyAccount>({
    userId: 'usr_12345',
    tier: 'bronze',
    points: 0,
    totalPointsEarned: 0,
    updatedAt: new Date().toISOString(),
  });
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [inventoryReservations, setInventoryReservations] = useState<InventoryReservation[]>([]);
  const [orderMergeOffers, setOrderMergeOffers] = useState<OrderMergeOffer[]>([]);
  const [servicePackages, setServicePackages] = useState<ServicePackage[]>([]);
  const [subscriptionOrders, setSubscriptionOrders] = useState<SubscriptionOrder[]>([]);
  const [priceAlerts, setPriceAlerts] = useState<PriceAlert[]>([]);
  const [memoryLane, setMemoryLane] = useState<MemoryLaneEntry[]>([]);
  const [surpriseMoments, setSurpriseMoments] = useState<SurpriseMoment[]>([]);
  const [moodState, setMoodState] = useState<MoodState | null>(null);
  const [providerTimeOff, setProviderTimeOff] = useState<ProviderTimeOff[]>([]);
  const [workerOffboardings, setWorkerOffboardings] = useState<WorkerOffboarding[]>([]);
  const [driverVehicles, setDriverVehicles] = useState<DriverVehicle[]>([]);
  const [taskDependencies, setTaskDependencies] = useState<TaskDependency[]>([]);
  const [soundSettings, setSoundSettings] = useState<SoundSettings>(DEFAULT_SOUND_SETTINGS);
  const [hapticSettings, setHapticSettings] = useState<HapticSettings>(DEFAULT_HAPTIC_SETTINGS);
  const [avatarCustomization, setAvatarCustomization] = useState<AvatarCustomization | null>(null);

  // ── PRD v84.0.0 Callbacks ──
  const addSubAccount = useCallback(
    (sub: SubAccount) => setSubAccounts((prev) => [...prev, sub]),
    []
  );
  const updateSubAccount = useCallback((id: string, updates: Partial<SubAccount>) => {
    setSubAccounts((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s))
    );
  }, []);
  const addSubAccountTransaction = useCallback(
    (txn: SubAccountTransaction) => setSubAccountTransactions((prev) => [txn, ...prev]),
    []
  );
  const fireTrigger = useCallback((event: TriggerEvent, details: Record<string, any>) => {
    const log = executeTrigger(event, details);
    setTriggerLogs((prev) => [log, ...prev]);
    return log;
  }, []);
  const requestAccountDeletion = useCallback(
    (userId: string, reason: string, feedback?: string) => {
      const request = createDeletionRequest(userId, reason, feedback);
      setDeletionRequests((prev) => [request, ...prev]);
      setDeletionLogs((prev) => [createDeletionLog(userId, 'requested', reason), ...prev]);
      fireTrigger('account.deleted', { userId, reason });
      return request;
    },
    [fireTrigger]
  );
  const setVibe = useCallback((vibe: ScreenVibe) => setActiveVibe(vibe), []);
  const setReceiptPersonalizationConfig = useCallback(
    (config: ReceiptPersonalization) => setReceiptPersonalization(config),
    []
  );
  const addShift = useCallback(
    (shift: Shift) => {
      setShifts((prev) => [...prev, shift]);
      fireTrigger('shift.created', { shiftId: shift.id, workerId: shift.workerId });
    },
    [fireTrigger]
  );
  const updateShift = useCallback(
    (id: string, updates: Partial<Shift>) =>
      setShifts((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s))),
    []
  );
  const clockIn = useCallback(
    (workerId?: string, workerName?: string) => {
      const now = new Date();
      const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')}`;
      const id = workerId ?? currentUser.id;
      const name = workerName ?? currentUser.name;
      setAttendance((prev) => {
        const open = prev.find((a) => a.workerId === id && a.date === dateKey && !a.clockOutAt);
        if (open) return prev;
        return [
          {
            id: `ATN-${Date.now().toString(36).toUpperCase()}`,
            workerId: id,
            workerName: name,
            date: dateKey,
            clockInAt: now.toISOString(),
          },
          ...prev,
        ];
      });
      fireTrigger('worker.clocked_in', { workerId: id, workerName: name });
      enqueueSync(`clock_in:${id}`, 'batch', id);
      publishRtEvent({
        kind: 'worker.clocked_in',
        entityType: 'worker',
        entityId: id,
        title: `${name} started shift`,
        detail: 'Shift clocked in — attendance recorded',
        tone: 'info',
      });
    },
    [fireTrigger, enqueueSync, publishRtEvent]
  );
  const clockOut = useCallback(
    (workerId?: string) => {
      const now = new Date();
      const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')}`;
      const id = workerId ?? currentUser.id;
      setAttendance((prev) =>
        prev.map((a) => {
          if (a.workerId !== id || a.date !== dateKey || a.clockOutAt) return a;
          const hours = Math.max(0, (now.getTime() - new Date(a.clockInAt).getTime()) / 3600000);
          return {
            ...a,
            clockOutAt: now.toISOString(),
            hours: Math.round(hours * 100) / 100,
          };
        })
      );
      fireTrigger('worker.clocked_out', { workerId: id });
      enqueueSync(`clock_out:${id}`, 'batch', id);
      publishRtEvent({
        kind: 'worker.clocked_out',
        entityType: 'worker',
        entityId: id,
        title: 'Shift ended',
        detail: 'Clock-out recorded · hours settled',
        tone: 'info',
      });
    },
    [fireTrigger, enqueueSync, publishRtEvent]
  );
  const addDriverAvailability = useCallback(
    (avail: DriverAvailabilityWindow) => {
      setDriverAvailability((prev) => [...prev, avail]);
      fireTrigger('driver.availability.set', { driverId: avail.driverId });
    },
    [fireTrigger]
  );
  const addTaskerAvailability = useCallback(
    (avail: TaskerAvailability) => {
      setTaskerAvailability((prev) => [...prev, avail]);
      fireTrigger('tasker.availability.set', { taskerId: avail.taskerId });
    },
    [fireTrigger]
  );
  const addGiftCard = useCallback((card: GiftCard) => setGiftCards((prev) => [card, ...prev]), []);
  const redeemGiftCardByCode = useCallback((code: string) => {
    setGiftCards((prev) =>
      prev.map((c) =>
        c.code === code
          ? { ...c, status: 'redeemed' as const, redeemedAt: new Date().toISOString() }
          : c
      )
    );
  }, []);
  const addLoyaltyPoints = useCallback((points: number) => {
    setLoyaltyAccount((prev) => {
      const newPoints = prev.points + points;
      return {
        ...prev,
        points: newPoints,
        totalPointsEarned: prev.totalPointsEarned + points,
        tier: getLoyaltyTier(newPoints),
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);
  const joinWaitlistForProduct = useCallback((productId: string, variant?: string) => {
    const entry = joinWaitlist(productId, 'usr_12345', variant);
    setWaitlist((prev) => [...prev, entry]);
    return entry;
  }, []);
  const addInventoryReservation = useCallback(
    (productId: string, quantity: number, minutes?: number) => {
      const reservation = createInventoryReservation(productId, 'usr_12345', quantity, minutes);
      setInventoryReservations((prev) => [...prev, reservation]);
      return reservation;
    },
    []
  );
  const addOrderMergeOffer = useCallback(
    (offer: OrderMergeOffer) => setOrderMergeOffers((prev) => [...prev, offer]),
    []
  );
  const acceptOrderMerge = useCallback(
    (offerId: string) =>
      setOrderMergeOffers((prev) =>
        prev.map((o) => (o.id === offerId ? { ...o, status: 'accepted' as const } : o))
      ),
    []
  );
  const addServicePackage = useCallback(
    (pkg: ServicePackage) => setServicePackages((prev) => [...prev, pkg]),
    []
  );
  const addSubscriptionOrder = useCallback(
    (sub: SubscriptionOrder) => setSubscriptionOrders((prev) => [...prev, sub]),
    []
  );
  const addPriceAlert = useCallback(
    (alert: PriceAlert) => setPriceAlerts((prev) => [...prev, alert]),
    []
  );
  const addMemoryLaneEntry = useCallback(
    (entry: MemoryLaneEntry) => setMemoryLane((prev) => [entry, ...prev]),
    []
  );
  const addSurpriseMoment = useCallback(
    (moment: SurpriseMoment) => setSurpriseMoments((prev) => [moment, ...prev]),
    []
  );
  const setMood = useCallback(
    (mood: UserMood, source: MoodState['source']) =>
      setMoodState(createMoodState('usr_12345', mood, source)),
    []
  );
  const addProviderTimeOff = useCallback(
    (timeOff: ProviderTimeOff) => {
      setProviderTimeOff((prev) => [...prev, timeOff]);
      fireTrigger('provider.time_off', { providerId: timeOff.providerId, type: timeOff.type });
    },
    [fireTrigger]
  );
  const addWorkerOffboarding = useCallback(
    (offboarding: WorkerOffboarding) => {
      setWorkerOffboardings((prev) => [...prev, offboarding]);
      fireTrigger('worker.offboarding_initiated', { workerId: offboarding.workerId });
    },
    [fireTrigger]
  );
  const completeOffboarding = useCallback(
    (id: string, finalPayoutUsd: number) => {
      setWorkerOffboardings((prev) =>
        prev.map((o) => (o.id === id ? completeWorkerOffboarding(o, finalPayoutUsd) : o))
      );
      fireTrigger('worker.offboarding_complete', { offboardingId: id });
    },
    [fireTrigger]
  );
  const addDriverVehicle = useCallback(
    (vehicle: DriverVehicle) => setDriverVehicles((prev) => [...prev, vehicle]),
    []
  );
  const switchActiveVehicle = useCallback(
    (vehicleId: string) => setDriverVehicles((prev) => setActiveVehicle(prev, vehicleId)),
    []
  );
  const setDefaultVehicleForTime = useCallback(
    (vehicleId: string, timeOfDay?: DriverVehicle['defaultTimeOfDay']) =>
      setDriverVehicles((prev) => setDefaultVehicle(prev, vehicleId, timeOfDay)),
    []
  );
  const addTaskDependency = useCallback(
    (dep: TaskDependency) => setTaskDependencies((prev) => [...prev, dep]),
    []
  );
  const updateTaskDependencyStatus = useCallback(
    (id: string, status: TaskDependency['status']) =>
      setTaskDependencies((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d))),
    []
  );
  const updateSoundSettings = useCallback(
    (settings: Partial<SoundSettings>) => setSoundSettings((prev) => ({ ...prev, ...settings })),
    []
  );
  const updateHapticSettings = useCallback(
    (settings: Partial<HapticSettings>) => setHapticSettings((prev) => ({ ...prev, ...settings })),
    []
  );
  const setAvatar = useCallback(
    (avatar: AvatarCustomization) => setAvatarCustomization(avatar),
    []
  );

  // Mirror parcel shipments into orderHistory (as ride-mode entries) so parcels
  // flow through the same lifecycle / real-time / sync / trigger systems.
  useEffect(() => {
    parcelShipments.forEach((ship) => {
      const orderStatus = parcelStatusToOrderStatus(ship.status);
      setOrderHistory((prev) => {
        const existing = prev.find((o) => o.id === ship.id);
        if (existing) {
          if (existing.status === orderStatus) return prev;
          return prev.map((o) =>
            o.id === ship.id
              ? {
                  ...o,
                  status: orderStatus,
                  stageSeconds: stageDurationFor(orderStatus),
                  eta: ORDER_STAGE_LABEL[orderStatus],
                }
              : o
          );
        }
        const entry: OrderHistoryEntry = {
          id: ship.id,
          mode: 'ride',
          title: `Parcel · ${ship.item}`,
          amount: `$${(ship.orderCostUsd ?? 0).toFixed(2)}`,
          date:
            ship.estimatedDate === 'Today'
              ? new Date().toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : ship.estimatedDate,
          provider: ship.courier ? `Courier: ${ship.courier}` : 'Courier',
          status: orderStatus,
          stageSeconds: stageDurationFor(orderStatus),
          eta: ORDER_STAGE_LABEL[orderStatus],
          placedAt: new Date().toISOString(),
        };
        return [entry, ...prev];
      });
    });
  }, [parcelShipments]);

  // Auto-advance parcel shipments: booking → transit → delivered
  const parcelStageRef = useRef<Record<string, { status: ShipmentStatus; at: number }>>({});
  useEffect(() => {
    const timer = setInterval(() => {
      parcelShipments.forEach((ship) => {
        if (ship.status === 'delivered') return;
        const prev = parcelStageRef.current[ship.id];
        if (!prev || prev.status !== ship.status) {
          parcelStageRef.current[ship.id] = { status: ship.status, at: Date.now() };
          return;
        }
        const age = Date.now() - prev.at;
        if (ship.status === 'booking' && age >= 8000) {
          updateParcelShipment(ship.id, { status: 'transit' });
          enqueueSync(`parcel_transit:${ship.id}`, 'batch', ship.id);
          publishRtEvent({
            kind: 'ride.status',
            entityType: 'ride',
            entityId: ship.id,
            title: 'Parcel picked up',
            detail: `${ship.item} is now in transit with ${ship.courier}`,
            tone: 'info',
          });
          fireTrigger('delivery.picked_up', { shipmentId: ship.id, item: ship.item });
        } else if (ship.status === 'transit' && age >= 15000) {
          completeParcelShipment(ship.id);
          enqueueSync(`parcel_delivered:${ship.id}`, 'critical', ship.id);
          publishRtEvent({
            kind: 'ride.status',
            entityType: 'ride',
            entityId: ship.id,
            title: 'Parcel delivered',
            detail: `${ship.item} delivered to ${ship.to}`,
            tone: 'success',
          });
          fireTrigger('delivery.delivered', { shipmentId: ship.id, item: ship.item });
        }
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [
    parcelShipments,
    updateParcelShipment,
    completeParcelShipment,
    enqueueSync,
    publishRtEvent,
    fireTrigger,
  ]);

  return (
    <AppContext.Provider
      value={{
        user,
        switchRole,
        signOut,
        activeMode,
        setActiveMode,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        decrementQuantity,
        clearCart,
        cartCount,
        cartSubtotalUsd,
        cartReservation,
        reservationMinutesLeft,
        holdCartReservation,
        releaseCartReservation,
        bundleSuggestions,
        applyBundleToCart,
        groupBuy,
        startGroupBuy,
        endGroupBuy,
        groupBuyTotalUsd,
        groupBuySavingsUsd,
        splitOrderPayment,
        dispatchLog,
        hotSwapLog,
        dispatchForRequest,
        dispatchCandidates,
        hotSwap,
        breakdownForActiveRide,
        syncQueue,
        lastSyncAt,
        enqueueSync,
        flushSyncTier,
        recalculateEta,
        reportDriverProximity,
        geofence,
        goodwillCredits,
        autoCompensateDelay,
        sosAlerts,
        triggerSos,
        resolveSos,
        avoidedRoads,
        toggleAvoidRoad,
        rtEvents,
        stocks,
        publishRtEvent,
        restockItem,
        pickQueue,
        pickBatches,
        completePickTask,
        completePickBatch,
        taskChecklists,
        toggleChecklistStep,
        guardianMode,
        toggleGuardianMode,
        performanceGrid,
        bumpWorkerActivity,
        notifications,
        currentOrder,
        placeOrder,
        clearOrder,
        walletBalance,
        addToWallet,
        deductFromWallet,
        orderEscrows,
        createOrderEscrow,
        releaseOrderEscrow,
        refundOrderEscrow,
        activeRide,
        setActiveRide,
        updateRideStatus,
        clearActiveRide,
        toggleRideFavorite,
        rideEscrows,
        createRideEscrow,
        releaseRideEscrow,
        rideRequests,
        acceptRideRequest,
        declineRideRequest,
        rideHistory,
        addRideToHistory,
        savedPlaces,
        addSavedPlace,
        removeSavedPlace,
        ridePreferences,
        setRidePreferences,
        quickRebook,
        addQuickRebook,
        savedRoutes,
        addSavedRoute,
        removeSavedRoute,
        rideDisputes,
        addRideDispute,
        rideAnalytics,
        lastReceipt,
        setLastReceipt,
        errandsTasks,
        addErrandsTask,
        updateErrandsTask,
        cancelErrandsTask,
        completeErrandsTask,
        rateErrandsTask,
        errandsHistory,
        favoriteTaskers,
        toggleFavoriteTasker,
        errandsChatMessages,
        sendErrandsMessage,
        getErrandsTask,
        acceptErrandsTask,
        declineErrandsTask,
        parcelShipments,
        addParcelShipment,
        updateParcelShipment,
        completeParcelShipment,
        cancelParcelShipment,
        orderHistory,
        updateOrderStatus,
        cancelOrder,
        disputeOrder,
        rateOrder,
        eatEventLog,
        updateEatStage,
        setHotBagVerified,
        acknowledgeDietary,
        reportDietaryViolation,
        markPrepDelayed,
        flashDeals,
        toggleFlashDeal,
        menuItems,
        toggleMenuItemAvailability,
        fleetWorkers,
        addFleetWorker,
        fleetVehicles,
        fleetAttendance,
        ownerWallet,
        workerPayroll,
        settleToOwnerWallet,
        payWorker,
        payAllWorkers,
        supportTickets,
        supportAgents,
        supportCsat,
        updateSupportTicket,
        ucpMerchants,
        ucpSyncErrors,
        ucpGmvUsd,
        lastUcpSyncAt,
        runUcpSync,
        updateUcpMerchant,
        driverProfile,
        driverChallenges,
        claimDriverChallenge,
        advanceDriverChallenge,
        whiteLabelConfig,
        setWhiteLabelConfig,
        chatThreads,
        chatMessages,
        sendChatMessage,
        markThreadRead,
        pushChatReply,
        cravingsList,
        addToCravings,
        removeFromCravings,
        toggleCraving,
        emit,
        subscribe,
        masterOrders,
        addMasterOrder,
        updateMasterOrderLeg,
        driverVerification,
        sobrietyChecks,
        sobrietyDeclaration,
        isDriverBlocked,
        getDriverBlockInfo,
        initiateSobrietyCheck,
        completeSobrietyCheck,
        recordSobrietyDeclaration,
        reportDriverForIntoxication,
        clearDriverBlock,
        penalizeDriverPermanently,
        resetSobrietyState,
        // PRD v84.0.0
        subAccounts,
        subAccountTransactions,
        triggerLogs,
        deletionRequests,
        deletionLogs,
        activeVibe,
        receiptPersonalization,
        shifts,
        attendance,
        driverAvailability,
        taskerAvailability,
        giftCards,
        loyaltyAccount,
        waitlist,
        inventoryReservations,
        orderMergeOffers,
        servicePackages,
        subscriptionOrders,
        priceAlerts,
        memoryLane,
        surpriseMoments,
        moodState,
        providerTimeOff,
        workerOffboardings,
        driverVehicles,
        taskDependencies,
        soundSettings,
        hapticSettings,
        avatarCustomization,
        addSubAccount,
        updateSubAccount,
        addSubAccountTransaction,
        fireTrigger,
        requestAccountDeletion,
        setVibe,
        setReceiptPersonalizationConfig,
        addShift,
        updateShift,
        clockIn,
        clockOut,
        addDriverAvailability,
        addTaskerAvailability,
        addGiftCard,
        redeemGiftCardByCode,
        addLoyaltyPoints,
        joinWaitlistForProduct,
        addInventoryReservation,
        addOrderMergeOffer,
        acceptOrderMerge,
        addServicePackage,
        addSubscriptionOrder,
        addPriceAlert,
        addMemoryLaneEntry,
        addSurpriseMoment,
        setMood,
        addProviderTimeOff,
        addWorkerOffboarding,
        completeOffboarding,
        addDriverVehicle,
        switchActiveVehicle,
        setDefaultVehicleForTime,
        addTaskDependency,
        updateTaskDependencyStatus,
        updateSoundSettings,
        updateHapticSettings,
        setAvatar,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
