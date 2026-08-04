import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import {
  Mode,
  ErrandTask,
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
import { currentUser, mockUsers } from '../data/mockData';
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

export interface CartItemType {
  id: string;
  name: string;
  variant?: string;
  qty: number;
  price: { usd: number; zig: number };
  mode: Mode;
  vendor: string;
  image?: string;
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
  createdAt: string;
}

export type RideStatus =
  | 'idle'
  | 'searching'
  | 'accepted'
  | 'en_route'
  | 'arrived'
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
  duration: number;
  distance: number;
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
  notifications: number;
  currentOrder: CurrentOrder | null;
  placeOrder: (order: Omit<CurrentOrder, 'id' | 'createdAt'>) => string;
  clearOrder: () => void;
  walletBalance: { usd: number; zig: number };
  deductFromWallet: (amount: { usd: number; zig: number }) => boolean;
  activeRide: ActiveRide | null;
  setActiveRide: (ride: ActiveRide | null) => void;
  updateRideStatus: (status: RideStatus) => void;
  clearActiveRide: () => void;
  toggleRideFavorite: () => void;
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
    duration: 20,
    distance: 9.8,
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
    serviceId: 'cleaning',
    serviceName: 'House Cleaning',
    category: 'Home',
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
    serviceId: 'delivery',
    serviceName: 'Package Delivery',
    category: 'Delivery',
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
    category: 'Technical',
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
    serviceId: 'pet_care',
    serviceName: 'Pet Care',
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
    serviceId: 'shopping',
    serviceName: 'Personal Shopping',
    category: 'Delivery',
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
    serviceId: 'tutoring',
    serviceName: 'Tutoring',
    category: 'Care',
    title: 'Math tutoring for Form 4',
    description: 'O-Level Maths revision, 2-hour session',
    formValues: { subject: 'Mathematics', level: 'O-Level' },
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
    userReview: 'Excellent tutor! Very patient and thorough.',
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

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(currentUser);
  const [activeMode, setActiveMode] = useState<Mode>('ride');
  const [cart, setCart] = useState<CartItemType[]>([]);
  const [notifications] = useState(currentUser.notifications);
  const [currentOrder, setCurrentOrder] = useState<CurrentOrder | null>(null);
  const [walletBalance, setWalletBalance] = useState({ usd: 45.0, zig: 1620 });
  const [activeRide, setActiveRide] = useState<ActiveRide | null>(null);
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

  const updateRideStatus = useCallback((status: RideStatus) => {
    setActiveRide((prev) => {
      if (!prev) return null;
      const updated = { ...prev, status };
      if (status === 'canceled') updated.cancelledAt = new Date().toISOString();
      if (status === 'completed') updated.completedAt = new Date().toISOString();
      return updated;
    });
  }, []);

  const clearActiveRide = useCallback(() => setActiveRide(null), []);

  const toggleRideFavorite = useCallback(() => {
    setActiveRide((prev) => (prev ? { ...prev, favorite: !prev.favorite } : null));
  }, []);

  const addRideToHistory = useCallback((entry: RideHistoryEntry) => {
    setRideHistory((prev) => [entry, ...prev]);
  }, []);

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
  }, []);

  const updateErrandsTask = useCallback(
    (id: string, updates: Partial<import('../types').ErrandTask>) => {
      setErrandsTasks((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
        )
      );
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
    },
    [errandsTasks]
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
    },
    [errandsTasks]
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
          i.id === item.id && i.variant === item.variant ? { ...i, qty: i.qty + item.qty } : i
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

  const clearCart = useCallback(() => setCart([]), []);

  const placeOrder = useCallback((order: Omit<CurrentOrder, 'id' | 'createdAt'>): string => {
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
    setCurrentOrder({
      ...order,
      id,
      createdAt: `${dateStr}, ${timeStr}`,
    });
    return id;
  }, []);

  const clearOrder = useCallback(() => setCurrentOrder(null), []);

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
        notifications,
        currentOrder,
        placeOrder,
        clearOrder,
        walletBalance,
        deductFromWallet,
        activeRide,
        setActiveRide,
        updateRideStatus,
        clearActiveRide,
        toggleRideFavorite,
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
