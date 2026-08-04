// ============================================
// v84.0.0 PRD — Missing Feature Types
// ============================================

// ── Sub-Account System (Section 7.14) ──
export type SubAccountDashboardOrigin =
  'client' | 'shop' | 'restaurant' | 'tasker' | 'fleet' | 'p2p_vendor';

export type SubAccountReleaseMethod = 'qr' | 'sms_pin' | 'face' | 'voice';

export interface SubAccount {
  id: string;
  ownerId: string;
  userId: string;
  dashboardOrigin: SubAccountDashboardOrigin;
  balanceUsd: number;
  balanceZig: number;
  initialBalanceUsd: number;
  initialBalanceZig: number;
  dailyLimitUsd: number;
  weeklyLimitUsd: number;
  monthlyLimitUsd: number;
  perTransactionLimitUsd: number;
  perVendorLimitUsd: number;
  expiryDate?: string;
  status: 'active' | 'expired' | 'suspended';
  allowedCategories: string[];
  allowedVendors: string[];
  allowedRoutes: string[];
  allowedDrivers: string[];
  allowedTaskers: string[];
  allowWithdrawal: boolean;
  requireApproval: boolean;
  qrCodeRelease: boolean;
  perShopAllocations: { shopId: string; amountUsd: number }[];
  dailySpentUsd: number;
  weeklySpentUsd: number;
  monthlySpentUsd: number;
  createdAt: string;
  updatedAt: string;
}

export interface SubAccountTransaction {
  id: string;
  subAccountId: string;
  vendor: string;
  amountUsd: number;
  category: string;
  method: SubAccountReleaseMethod;
  status: 'pending' | 'approved' | 'blocked' | 'completed';
  createdAt: string;
}

// ── Trigger Engine (Section 27) ──
export type TriggerEvent =
  | 'worker.clocked_in'
  | 'worker.clocked_out'
  | 'task.completed'
  | 'worker.missed_shift'
  | 'subaccount.low_balance'
  | 'subaccount.limit_exceeded'
  | 'subaccount.created'
  | 'subaccount.approval_needed'
  | 'subaccount.approved'
  | 'driver.sobriety_failed'
  | 'driver.license_expired'
  | 'vehicle.registration_expired'
  | 'order.placed'
  | 'order.delayed'
  | 'ride.accepted'
  | 'ride.completed'
  | 'account.deleted'
  | 'client.inactive'
  | 'provider.low_rating'
  | 'inventory.low_stock'
  | 'payment.failed'
  | 'shift.created'
  | 'shift.confirmed'
  | 'shift.declined'
  | 'shift.starts_soon'
  | 'shift.missed'
  | 'driver.availability.set'
  | 'driver.peak_hours.suggested'
  | 'schedule.optimized'
  | 'tasker.availability.set'
  | 'task.predicted'
  | 'offline.actions.pending'
  | 'driver.mismatched.vehicle'
  | 'merchant.cross.sell'
  | 'feedback.voted'
  | 'notification.fatigue'
  | 'search.frustration'
  | 'onboarding.stuck'
  | 'driver.peak.opportunity'
  | 'worker.offboarding_initiated'
  | 'worker.offboarding_complete'
  | 'provider.time_off'
  | 'price.drop'
  | 'waitlist.restock'
  | 'subscription.due'
  | 'kombi.stop_approaching'
  | 'kombi.seat_released'
  | 'delivery.weight_calculated'
  | 'delivery.assigned'
  | 'delivery.picked_up'
  | 'delivery.out_for_delivery'
  | 'delivery.delivered'
  | 'delivery.insurance_claimed'
  | 'pool.match_found'
  | 'scheduled_ride.reminder_24h'
  | 'scheduled_ride.reminder_1h';

export interface TriggerDefinition {
  id: string;
  event: TriggerEvent;
  condition: string;
  action: string;
  notified: string[];
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
}

export interface TriggerLog {
  id: string;
  triggerId: string;
  event: TriggerEvent;
  condition: string;
  action: string;
  result: 'success' | 'failed' | 'skipped';
  details: Record<string, any>;
  executedAt: string;
}

// ── Account Deletion (Section 7.15) ──
export interface AccountDeletionRequest {
  id: string;
  userId: string;
  reason: string;
  feedback?: string;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  requestedAt: string;
  scheduledDeletionAt?: string;
  deletedAt?: string;
}

export interface DeletionLog {
  id: string;
  userId: string;
  action: string;
  details: string;
  createdAt: string;
}

// ── Screen Vibe Customization (Section 12) ──
export type ScreenVibe =
  | 'classic'
  | 'anime'
  | 'church'
  | 'running'
  | 'holiday'
  | 'big_event'
  | 'night'
  | 'spring'
  | 'fire'
  | 'ocean'
  | 'nature'
  | 'rainbow'
  | 'unicorn'
  | 'gaming';

export interface VibeConfig {
  id: ScreenVibe;
  label: string;
  icon: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  description: string;
}

// ── Receipt Personalization (Section 11) ──
export interface ReceiptPersonalization {
  defaultMessage: string;
  showWorkerName: boolean;
  showWorkerPhoto: boolean;
  handwrittenSignature: boolean;
  thankYouAnimation: 'sparkles' | 'hearts' | 'confetti' | 'none';
  receiptTheme: 'warm' | 'playful' | 'classic' | 'premium';
  videoThankYou?: string;
  voiceNote?: string;
  sticker?: string;
}

// ── Scheduling & Availability (Section 28) ──
export interface Shift {
  id: string;
  ownerId: string;
  workerId: string;
  date: string;
  startTime: string;
  endTime: string;
  role: string;
  status: 'pending' | 'confirmed' | 'declined' | 'completed' | 'missed';
  confirmedAt?: string;
}

export interface DriverAvailabilityWindow {
  id: string;
  driverId: string;
  days: number[];
  startTime: string;
  endTime: string;
  routes: string[];
}

export interface TaskerAvailability {
  id: string;
  taskerId: string;
  days: number[];
  startTime: string;
  endTime: string;
  categories: string[];
}

// ── Gift Cards & Loyalty (Section 7.1) ──
export interface GiftCard {
  id: string;
  senderId: string;
  recipientPhone: string;
  amountUsd: number;
  code: string;
  status: 'active' | 'redeemed' | 'expired';
  createdAt: string;
  redeemedAt?: string;
}

export type LoyaltyTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface LoyaltyAccount {
  userId: string;
  tier: LoyaltyTier;
  points: number;
  totalPointsEarned: number;
  updatedAt: string;
}

// ── Waitlist & Inventory (Section 3.2) ──
export interface WaitlistEntry {
  id: string;
  productId: string;
  userId: string;
  variant?: string;
  joinedAt: string;
  notifiedAt?: string;
  purchaseWindow?: string;
  status: 'waiting' | 'notified' | 'purchased' | 'expired';
}

export interface InventoryReservation {
  id: string;
  productId: string;
  userId: string;
  quantity: number;
  expiresAt: string;
}

// ── Order Merging (Section 3.2) ──
export interface OrderMergeOffer {
  id: string;
  orderId: string;
  existingOrderId: string;
  providerId: string;
  providerName: string;
  offeredAt: string;
  expiresAt: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
}

// ── Service Packages (Sections 3.3/3.4) ──
export interface ServicePackage {
  id: string;
  providerId: string;
  providerType: 'restaurant' | 'tasker' | 'shop';
  name: string;
  description: string;
  priceUsd: number;
  includedItems: string[];
  discountPct: number;
  active: boolean;
  createdAt: string;
}

// ── Subscription Orders (Section 3.2) ──
export interface SubscriptionOrder {
  id: string;
  userId: string;
  providerId: string;
  items: { name: string; qty: number; priceUsd: number }[];
  frequency: 'daily' | 'weekly' | 'monthly' | 'custom';
  nextOrderDate: string;
  status: 'active' | 'paused' | 'cancelled';
  createdAt: string;
}

// ── Price Alerts & Comparison (Section 3.2) ──
export interface PriceAlert {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  targetPriceUsd: number;
  currentPriceUsd: number;
  triggeredAt?: string;
  createdAt: string;
}

export interface ProductComparison {
  id: string;
  userId: string;
  productIds: string[];
  createdAt: string;
}

// ── Memory Lane (Section 17) ──
export interface MemoryLaneEntry {
  id: string;
  userId: string;
  type: 'first_ride' | 'first_order' | 'milestone' | 'anniversary' | 'favorite' | 'year_in_review';
  description: string;
  date: string;
  icon: string;
}

// ── Surprise & Delight (Section 19) ──
export interface SurpriseMoment {
  id: string;
  userId: string;
  type: 'free_delivery' | 'discount_code' | 'free_upgrade' | 'free_snack' | 'cashback' | 'confetti';
  description: string;
  valueUsd: number;
  createdAt: string;
  claimed: boolean;
}

// ── Mood Detection (Section 16) ──
export type UserMood = 'happy' | 'sad' | 'energetic' | 'tired' | 'anxious' | 'celebratory';

export interface MoodState {
  userId: string;
  mood: UserMood;
  detectedAt: string;
  source: 'manual' | 'behavior' | 'time' | 'activity';
}

// ── Provider Time-Off (Section 5) ──
export interface ProviderTimeOff {
  id: string;
  providerId: string;
  providerType: 'shop' | 'restaurant' | 'tasker' | 'driver';
  type: 'scheduled' | 'emergency' | 'partial';
  startDate: string;
  endDate: string;
  reason?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

// ── Worker Offboarding (Section 5) ──
export interface WorkerOffboarding {
  id: string;
  ownerId: string;
  workerId: string;
  workerName: string;
  type: 'resignation' | 'termination';
  reason: string;
  status: 'initiated' | 'in_progress' | 'completed';
  pendingTasksReassigned: boolean;
  subAccountBalanceTransferred: boolean;
  finalPayoutUsd: number;
  initiatedAt: string;
  completedAt?: string;
}

// ── Multi-Vehicle Driver (Section 3.1) ──
export interface DriverVehicle {
  id: string;
  driverId: string;
  type:
    | 'moto'
    | 'sedan'
    | 'xl'
    | 'premium'
    | 'kombi'
    | 'bus'
    | 'truck_5t'
    | 'truck_10t'
    | 'truck_15t'
    | 'truck_30t';
  plate: string;
  make: string;
  model: string;
  active: boolean;
  isDefault: boolean;
  defaultTimeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night';
  createdAt: string;
}

// ── Task Dependencies (Section 3.4) ──
export interface TaskDependency {
  id: string;
  taskId: string;
  dependentTaskId: string;
  type: 'sequential' | 'parallel' | 'conditional';
  status: 'pending' | 'complete' | 'blocked';
}

// ── Dynamic Greetings (Section 13) ──
export interface DynamicGreeting {
  id: string;
  trigger: 'time' | 'weather' | 'behavior' | 'life_event' | 'season' | 'holiday' | 'community';
  message: string;
  icon: string;
}

// ── Thank You Video (Section 18) ──
export interface ThankYouVideo {
  id: string;
  sellerId: string;
  sellerName: string;
  videoUrl: string;
  durationSeconds: number;
  createdAt: string;
}

// ── Community Vibes (Section 20) ──
export interface CommunityVibe {
  vibe: ScreenVibe;
  usageCount: number;
  percentage: number;
}

// ── Generative UI (Section 9) ──
export interface GeneratedUIComponent {
  id: string;
  mode: 'ride' | 'shop' | 'eat' | 'errands';
  componentType: string;
  layout: 'list' | 'grid' | 'carousel' | 'map' | 'form';
  priority: number;
  config: Record<string, any>;
}

// ── Cash Payment (Section 10) ──
export interface CashPaymentOrder {
  id: string;
  orderId: string;
  type: 'cash_on_delivery' | 'cash_to_agent';
  agentId?: string;
  amountUsd: number;
  status: 'pending' | 'collected' | 'confirmed' | 'failed';
  createdAt: string;
}

// ── Sound & Haptic (Section 14) ──
export interface SoundSettings {
  buttonClick: 'click' | 'pop' | 'tap' | 'soft' | 'none';
  notification: 'ding' | 'chime' | 'bell' | 'soft' | 'none';
  orderConfirmation: 'success' | 'cheer' | 'celebration' | 'soft' | 'none';
  rideArrival: 'horn' | 'bell' | 'soft' | 'none';
  paymentSuccess: 'cash_register' | 'success' | 'soft' | 'none';
  error: 'buzzer' | 'soft' | 'none';
  qrScan: 'beep' | 'success' | 'soft' | 'none';
}

export interface HapticSettings {
  buttonTap: boolean;
  addToCart: boolean;
  orderPlaced: boolean;
  toggleSwitch: boolean;
  notification: boolean;
  qrScan: boolean;
}

// ── Avatar Customization (Section 15) ──
export interface AvatarCustomization {
  userId: string;
  type: 'photo' | 'builder' | 'ai' | 'nft' | 'animated' | 'mascot';
  photoUrl?: string;
  builderConfig?: Record<string, string>;
  nftAddress?: string;
  mascotId?: string;
}

// ── Dynamic Bus Stop Booking (v85.0.0) ──
export interface BusStop {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  routeId: string;
  stopOrder: number;
  isUpcoming: boolean;
  passengersAlighting: number;
  seatsAvailableAfterAlighting: number;
}

export interface KombiLiveStatus {
  routeId: string;
  driverId: string;
  driverName: string;
  vehiclePlate: string;
  currentStopIndex: number;
  occupancy: number;
  totalSeats: number;
  etaToNextStop: number;
  passengersAlightingAtNextStop: number;
  seatsAvailableAfterAlighting: number;
  isApproaching: boolean;
}

export interface BusStopBooking {
  id: string;
  userId: string;
  routeId: string;
  boardingStopId: string;
  alightingStopId: string;
  seatNumber: string;
  fare: number;
  status: 'reserved' | 'boarded' | 'alighted' | 'cancelled';
  boardedAt?: string;
  alightedAt?: string;
  createdAt: string;
}

// ── Ride Pooling (v85.0.0) ──
export interface RidePoolMatch {
  id: string;
  rideId: string;
  passengers: PoolPassenger[];
  optimizedRoute: string;
  poolDiscountPct: number;
  estimatedSavings: number;
  status: 'waiting' | 'matched' | 'in_progress' | 'completed';
  createdAt: string;
}

export interface PoolPassenger {
  id: string;
  name: string;
  pickup: string;
  dropoff: string;
  rating: number;
  status: 'waiting' | 'matched' | 'picked_up' | 'dropped_off';
}

// ── Central Delivery Engine (v85.0.0) ──
export interface DeliveryOrder {
  id: string;
  orderId: string;
  sourceMode: 'shop' | 'eat' | 'errands' | 'business' | 'ride';
  vehicleType: VehicleType;
  weightKg: number;
  pickup: string;
  dropoff: string;
  status: 'pending' | 'assigned' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered';
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  etaMinutes?: number;
  proofOfDelivery?: ProofOfDelivery;
  insuranceClaimId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProofOfDelivery {
  photoUrl: string;
  signature: string;
  notes: string;
  deliveredAt: string;
}

export interface DeliveryStats {
  today: number;
  onTimePct: number;
  avgRating: number;
  totalWeightKg: number;
}

// ── Smart Vehicle Recommendation (v85.0.0) ──
export interface VehicleRecommendation {
  vehicle: VehicleType;
  weightRange: string;
  price: number;
  etaMinutes: number;
  matchScore: number;
  isBestMatch: boolean;
}

export interface DeliveryBundle {
  id: string;
  items: BundleItem[];
  totalWeightKg: number;
  recommendedVehicle: VehicleType;
  totalPrice: number;
  savingsPct: number;
  mode: 'shop' | 'eat' | 'errands' | 'business';
}

export interface BundleItem {
  id: string;
  name: string;
  weightKg: number;
  priceUsd: number;
  mode: 'shop' | 'eat' | 'errands' | 'business';
  vendorId: string;
}

export interface WeightEstimate {
  itemDescription: string;
  estimatedWeightKg: number;
  confidence: number;
  photoUrl?: string;
}

export interface DeliveryInsurance {
  orderId: string;
  coverageAmount: number;
  premium: number;
  status: 'active' | 'claimed' | 'expired';
  claimId?: string;
}

export type VehicleType =
  | 'moto'
  | 'sedan'
  | 'xl'
  | 'premium'
  | 'kombi'
  | 'bus'
  | 'truck_5t'
  | 'truck_10t'
  | 'truck_15t'
  | 'truck_30t';
