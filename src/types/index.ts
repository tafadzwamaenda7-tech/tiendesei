export type Mode = 'ride' | 'shop' | 'eat' | 'errands';

// ============================================
// B2B Marketplace Types
// ============================================
export interface B2BOrder {
  id: string;
  supplierId: string;
  supplierName: string;
  items: { productName: string; quantity: number; unitPrice: number }[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentMethod: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// Intelligence Report Types
// ============================================
export interface IntelligenceReport {
  id: string;
  title: string;
  summary: string;
  category: 'spending' | 'trend' | 'recommendation' | 'alert' | 'insight';
  metrics: Record<string, number>;
  createdAt: string;
}

// ============================================
// Master Order Chain Types (Orchestrate)
// ============================================
export interface MasterOrderChainStep {
  id: string;
  type: Mode;
  providerName: string;
  description: string;
  amount: number;
  status: string;
  created_at: string;
  completed_at?: string;
}

export interface MasterOrderChain {
  id: string;
  userId: string;
  title: string;
  steps: MasterOrderChainStep[];
  totalAmount: number;
  status: 'active' | 'completed' | 'cancelled';
  escrowHold: number;
  paymentMethod: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// Parcel Delivery Types
// ============================================
export interface ParcelDeliveryOption {
  id: string;
  name: string;
  description: string;
  maxWeight: number;
  price: Price;
  estimatedTime: string;
  courier: string;
  trackingAvailable: boolean;
}

export type UserRole =
  | 'client'
  | 'shop'
  | 'restaurant'
  | 'tasker'
  | 'driver'
  | 'admin'
  | 'support'
  | 'vendor'
  | 'worker';

export interface RoleInfo {
  roleId: string;
  roleType: UserRole;
  status: 'active' | 'inactive' | 'suspended' | 'pending_verification';
  isDefault: boolean;
  icon: string;
  description: string;
  notificationBadge: number;
  keyMetric: string;
  lastAccessed: string | null;
  businessName?: string;
  isBusinessVerified?: boolean;
}

export interface RoleApplication {
  applicationId: string;
  roleType: UserRole;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  submittedAt: string;
  estimatedReviewTime?: string;
}

export interface QuickStats {
  totalOrders: number;
  totalSpentUsd: number;
  totalEarningsUsd: number;
  activeOrders?: number;
  pendingBills?: number;
  savingsProgress?: number;
}

export interface UserSettings {
  language: string;
  pushEnabled: boolean;
  smsEnabled: boolean;
  emailEnabled: boolean;
  darkMode: boolean;
  twoFactorEnabled: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  wallet: Wallet;
  defaultAddress: {
    home: string;
    work: string;
  };
  savedPaymentMethods: PaymentMethod[];
  notifications: number;
  photoUrl?: string;
  kycTier?: number;
  trustScore?: number;
  bio?: string;
  location?: string;
  memberSince?: string;
  roles?: RoleInfo[];
  pendingApplications?: RoleApplication[];
  quickStats?: QuickStats;
  settings?: UserSettings;
}

export interface Wallet {
  usd: number;
  zig: number;
  gbp: number;
}

export interface PaymentMethod {
  id: string;
  type: 'ecocash' | 'card' | 'bank' | 'wallet';
  number: string;
}

export interface Price {
  usd: number;
  zig: number;
}

export interface Address {
  id: string;
  label: string;
  address: string;
  lat?: number;
  lng?: number;
}

export interface Order {
  id: string;
  userId: string;
  mode: Mode;
  items: OrderItem[];
  total: Price;
  delivery?: {
    fee: Price;
    address: string;
  };
  tax: Price;
  discount: Price;
  grandTotal: Price;
  status: OrderStatus;
  paymentMethod: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  name: string;
  variant?: string;
  qty: number;
  price: Price;
  image?: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'ready'
  | 'in_transit'
  | 'delivered'
  | 'completed'
  | 'cancelled';

export interface RideBooking {
  pickup: string;
  dropoff: string;
  vehicle: VehicleType;
  fareEstimate: Price;
  eta: string;
  surgeMultiplier: number;
  nearbyDrivers: number;
}

export type VehicleType = 'sedan' | 'xl' | 'premium' | 'bike' | 'kombi' | 'bus' | 'truck';

export interface Driver {
  id: string;
  name: string;
  photo: string;
  rating: number;
  totalRides: number;
  vehicle: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  image: string;
  images: string[];
  price: Price;
  rating: number;
  reviewsCount: number;
  availability: string;
  source: 'formal' | 'informal' | 'vendor' | 'p2p';
  vendor: string;
  inStock: boolean;
  variants?: ProductVariant[];
}

export interface ProductVariant {
  name: string;
  price: number;
}

export interface Restaurant {
  id: string;
  name: string;
  image: string;
  rating: number;
  cuisine: string;
  deliveryTime: string;
  deliveryFee: number;
  promotion?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  modifiers?: Modifier[];
  popular?: boolean;
  dietary?: string[];
  chefsSpecial?: boolean;
  available?: boolean;
}

export interface Modifier {
  name: string;
  price: number;
}

export interface Task {
  id: string;
  category: string;
  title: string;
  description: string;
  addOns: string[];
  schedule: string;
  duration: number;
  location: string;
  budget: number;
  status: TaskStatus;
}

export type TaskStatus =
  'posted' | 'accepted' | 'en_route' | 'checked_in' | 'in_progress' | 'completed' | 'cancelled';

export interface ServiceField {
  name: string;
  type:
    | 'text'
    | 'number'
    | 'slider'
    | 'dropdown'
    | 'checkboxes'
    | 'photo_upload'
    | 'address'
    | 'phone'
    | 'textarea'
    | 'toggle'
    | 'schedule'
    | 'dimensions'
    | 'multi_input';
  label: string;
  placeholder?: string;
  options?: string[];
  min?: number;
  max?: number;
  unit?: string;
  required?: boolean;
  addons?: { name: string; price: number }[];
  section?: string;
}

export type ServiceCategory = 'Care' | 'Cleaning' | 'Trade' | 'Logistics' | 'Shopping' | 'Outdoor';

export interface ServiceConfig {
  id: string;
  name: string;
  iconName: string;
  description: string;
  category: ServiceCategory;
  color: string;
  lightBg: string;
  pricingModel: 'hourly' | 'fixed' | 'distance' | 'per_item' | 'fixed_plus_items';
  basePrice: number;
  priceUnit: string;
  rating: number;
  reviewCount: number;
  durationLabel: string;
  bookingWindow: string;
  emergencySupported: boolean;
  typicalTasks: string[];
  requirements: string[];
  fields: ServiceField[];
  workflow: string[];
  taskCount: number;
}

export interface Tasker {
  id: string;
  name: string;
  photo: string;
  rating: number;
  totalTasks: number;
  skills: string[];
  availability: string;
  verified: boolean;
  location: string;
  bio: string;
}

export interface CommunityPost {
  id: string;
  type: 'help_needed' | 'help_offered';
  userName: string;
  userAvatar: string;
  title: string;
  description: string;
  category: string;
  location: string;
  timestamp: string;
  responses: number;
  likes: number;
}

export interface TaskerReview {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  text: string;
  date: string;
  taskerId?: string;
}

// Extended task for errands state management
export interface ErrandTask {
  id: string;
  serviceId: string;
  serviceName: string;
  category: string;
  title: string;
  description: string;
  formValues: Record<string, any>;
  addOns: { name: string; price: number }[];
  workflow?: string[];
  schedule: string;
  time: string;
  duration: number;
  location: string;
  budget: number;
  estimate: number;
  status: TaskStatus;
  taskerId?: string;
  taskerName?: string;
  taskerRating?: number;
  taskerAvatar?: string;
  paymentMethod: string;
  paidBySelf: boolean;
  recipientPhone?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  cancelledAt?: string;
  userRating?: number;
  userReview?: string;
}

export interface ErrandsHistoryEntry {
  id: string;
  serviceName: string;
  category: string;
  title: string;
  location: string;
  date: string;
  amount: number;
  status: 'completed' | 'cancelled' | 'active';
  taskerName: string;
  taskerRating?: number;
  duration: number;
  userRating?: number;
  userReview?: string;
}

export interface ErrandsChatMessage {
  id: string;
  taskId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  read: boolean;
}

export interface ErrandService {
  id: string;
  name: string;
  iconName: string;
  description: string;
  color: string;
  category: string;
  basePrice: number;
  pricingModel: 'hourly' | 'fixed' | 'distance' | 'per_item' | 'fixed_plus_items';
  estimatedDuration: string;
  popular: boolean;
}

// BiteSight - TikTok-meets-DoorDash food video discovery
export interface FoodVideo {
  id: string;
  dishName: string;
  restaurantName: string;
  restaurantId: string;
  description: string;
  price: number;
  priceZig: number;
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  distance: string;
  tags: string[];
  likes: number;
  comments: number;
  shares: number;
  orders: number;
  liked: boolean;
  inCravings: boolean;
  gradientColors: string[];
  icon: string;
  category: string;
}

export interface FriendActivity {
  id: string;
  friendName: string;
  friendInitial: string;
  friendColor: string;
  dishName: string;
  restaurantName: string;
  rating: number;
  timestamp: string;
  action: 'ordered' | 'liked' | 'reviewed';
  price: number;
}

export interface CravingsList {
  id: string;
  dishName: string;
  restaurantName: string;
  price: number;
  addedAt: string;
  gradientColors: string[];
  icon: string;
}

// ============================================
// BiteSight Merchant Portal Types
// ============================================

export interface MerchantMenuItem {
  id: string;
  name: string;
  price: number;
  onFeed: boolean;
  inStock: boolean;
  videoAssetId?: string;
  category: string;
}

export interface KitchenOrder {
  id: string;
  orderNumber: string;
  dishName: string;
  specialInstructions?: string;
  quantity: number;
  price: number;
  status: 'new' | 'accepted' | 'preparing' | 'ready' | 'dispatched' | 'completed' | 'cancelled';
  targetPrepTime: number; // minutes
  elapsed: number; // minutes elapsed
  createdAt: string;
  customerName?: string;
  videoAssetId?: string;
  riderId?: string;
  riderName?: string;
  riderEta?: number; // minutes
}

export interface MerchantDashboardStats {
  activeOrders: number;
  completedToday: number;
  avgPrepTime: number;
  revenue: number;
  rating: number;
  totalRatings: number;
}

// ============================================
// BiteSight Creator Studio Types
// ============================================

export interface CreatorVideo {
  id: string;
  title: string;
  restaurantName: string;
  restaurantId: string;
  menuItemName: string;
  menuItemId: string;
  status: 'uploading' | 'processing' | 'moderation' | 'live' | 'rejected' | 'draft';
  uploadProgress?: number;
  views: number;
  watchTime: number; // seconds
  ordersDriven: number;
  revenueGenerated: number;
  creatorPayout: number;
  conversionRate: number;
  uploadedAt: string;
  thumbnailGradient: string[];
  thumbnailIcon: string;
  resolution: string;
  fps: number;
}

export interface CreatorEarnings {
  totalEarned: number;
  pendingPayout: number;
  availableBalance: number;
  本月Earned: number;
  totalVideos: number;
  totalViews: number;
  totalOrdersDriven: number;
}

export interface CreatorProfile {
  id: string;
  name: string;
  handle: string;
  avatarColor: string;
  followerCount: number;
  videoCount: number;
  joinedDate: string;
  verified: boolean;
}

// ============================================
// BiteSight Admin Command Center Types
// ============================================

export interface RiderLocation {
  id: string;
  name: string;
  status: 'available' | 'busy' | 'offline';
  latitude: number;
  longitude: number;
  currentOrderId?: string;
  heading: number;
  speed: number;
  lastUpdate: string;
}

export interface AdminAlert {
  id: string;
  type: 'prep_delay' | 'rider_unavailable' | 'high_demand' | 'system' | 'weather' | 'safety';
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  restaurantName?: string;
  restaurantId?: string;
  orderId?: string;
  riderId?: string;
  timestamp: string;
  acknowledged: boolean;
  actionLabel?: string;
  actionCallback?: string;
}

export interface DispatchEntry {
  id: string;
  orderId: string;
  orderNumber: string;
  riderId: string;
  riderName: string;
  restaurantName: string;
  customerName: string;
  status: 'assigned' | 'pickup' | 'in_transit' | 'delivered';
  eta: number; // minutes
  distance: number; // km
  timestamp: string;
  pickupLat: number;
  pickupLng: number;
  dropoffLat: number;
  dropoffLng: number;
}

export interface RegionStats {
  name: string;
  activeRiders: number;
  activeOrders: number;
  avgDeliveryTime: number;
  completionRate: number;
  totalRevenue: number;
  demandZones: number;
}

export interface GeofenceConfig {
  id: string;
  merchantName: string;
  radius: number; // km
  active: boolean;
  riderCount: number;
  orderCount: number;
  status: 'healthy' | 'stretched' | 'critical';
}

// ============================================
// BiteSight Consumer App Refinements
// ============================================

export interface OrderConfirmation {
  orderId: string;
  orderNumber: string;
  dishName: string;
  restaurantName: string;
  price: number;
  estimatedDelivery: string;
  riderName?: string;
  riderPhoto?: string;
  videoSource?: string;
  createdAt: string;
}

export interface LifeVaultItem {
  id: string;
  category: string;
  name: string;
  value: string;
  amount?: Price;
  dueDate?: string;
  expiryDate?: string;
  status: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  read: boolean;
}

export interface ChatThread {
  id: string;
  providerName: string;
  providerAvatar: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  messages: ChatMessage[];
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: string;
  read: boolean;
  timestamp: string;
}

// UCP Types
export interface UCPMerchant {
  id: string;
  name: string;
  type: 'formal' | 'informal' | 'vendor';
  description: string;
  phone: string;
  whatsapp?: string;
  location: string;
  rating: number;
  totalOrders: number;
  joinedDate: string;
  isVerified: boolean;
  avatar?: string;
  catalogItems: number;
  ucpProfileId: string;
}

export interface UCPProduct {
  id: string;
  merchantId: string;
  merchantName: string;
  name: string;
  description: string;
  price: Price;
  image: string;
  category: string;
  inStock: boolean;
  ucpProductId: string;
}

export interface UCPGlobalCart {
  id: string;
  merchants: UCPMerchantCart[];
  totalItems: number;
  totalAmount: Price;
  createdAt: string;
}

export interface UCPMerchantCart {
  merchant: UCPMerchant;
  items: UCPCartItem[];
  subtotal: Price;
  deliveryFee: Price;
}

export interface UCPCartItem {
  product: UCPProduct;
  quantity: number;
  itemTotal: Price;
}

export interface UCPOnboardingStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

// ============================================
// KYC/AML Types
// ============================================

export type KYCLevel = 1 | 2 | 3;

export interface KYCStatus {
  tier: KYCLevel;
  phoneVerified: boolean;
  nameVerified: boolean;
  idVerified: boolean;
  photoVerified: boolean;
  addressVerified: boolean;
  bankVerified: boolean;
  dailyLimitUsd: number;
  withdrawalLimitUsd: number;
}

export const KYC_TIER_LIMITS: Record<
  KYCLevel,
  { dailyUsd: number; withdrawalUsd: number; description: string; requirements: string[] }
> = {
  1: {
    dailyUsd: 100,
    withdrawalUsd: 0,
    description: 'Basic',
    requirements: ['Phone Number', 'Full Name'],
  },
  2: {
    dailyUsd: 500,
    withdrawalUsd: 500,
    description: 'Intermediate',
    requirements: ['National ID', 'Selfie Photo (Liveness)'],
  },
  3: {
    dailyUsd: 5000,
    withdrawalUsd: 10000,
    description: 'Full',
    requirements: ['Proof of Address', 'Bank Statement'],
  },
};

// ============================================
// Cross-Mode Orchestration Types
// ============================================

export type MasterOrderStatus = 'active' | 'completed' | 'cancelled';

export interface MasterOrderLeg {
  legId: string;
  type: Mode;
  providerId: string;
  providerName: string;
  description: string;
  amount: number;
  status: string;
  created_at: string;
  completed_at?: string;
}

export interface MasterOrder {
  masterId: string;
  userId: string;
  legs: MasterOrderLeg[];
  totalAmount: number;
  status: MasterOrderStatus;
  escrowHold: number;
  paymentMethod: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// Support Dashboard Types
// ============================================

export interface SupportTicket {
  id: string;
  user: { id: string; name: string; phone: string; photo?: string };
  type: 'ride' | 'shop' | 'eat' | 'errands' | 'payment' | 'account' | 'other';
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in_progress' | 'waiting_on_user' | 'resolved' | 'closed';
  assignedTo: string | null;
  created_at: string;
  updated_at: string;
  related_transactions?: string[];
  related_order?: string;
  messages: SupportTicketMessage[];
  internal_notes: InternalNote[];
  evidence: TicketEvidence[];
}

export interface SupportTicketMessage {
  id: string;
  sender: string;
  sender_type: 'user' | 'agent' | 'system';
  text: string;
  timestamp: string;
}

export interface InternalNote {
  id: string;
  agent_id: string;
  agent_name: string;
  text: string;
  timestamp: string;
}

export interface TicketEvidence {
  type: 'photo' | 'screenshot' | 'gps_log' | 'receipt';
  url: string;
  uploaded_at: string;
}

export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  solution: string;
  category: string;
  tags: string[];
}

export interface CSATResponse {
  id: string;
  ticket_id: string;
  user_name: string;
  rating: number;
  comment?: string;
  date: string;
}

export interface SupportAgent {
  id: string;
  name: string;
  email: string;
  openTickets: number;
  avgResponseTime: string;
  avgResolutionTime: string;
  satisfactionRate: number;
  urgentTickets: number;
  status: 'online' | 'away' | 'offline';
}

// ============================================
// Enhanced Admin Dashboard Types
// ============================================

export interface AdminPlatformMetrics {
  totalUsers: number;
  totalTransactions: number;
  totalRevenue: { usd: number; zig: number };
  activeProviders: number;
  disputeRate: number;
  userGrowthMonthly: number;
  topMode: string;
  dailyActiveUsers: number;
  weeklyActiveUsers: number;
}

export interface AdminUserEntry {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: UserRole;
  status: 'active' | 'frozen' | 'suspended' | 'pending_kyc';
  kycTier: number;
  createdAt: string;
  lastActive: string;
  totalTransactions: number;
  totalSpent: number;
}

export interface AdminTransaction {
  id: string;
  user: string;
  userId: string;
  type: string;
  amount: number;
  currency: 'USD' | 'ZiG';
  status: 'pending' | 'captured' | 'refunded' | 'failed';
  escrowStatus: 'held' | 'released' | 'disputed';
  provider: string;
  providerId: string;
  orderId: string;
  mode: Mode;
  createdAt: string;
  fee: number;
  flags: AdminFlag[];
}

export interface AdminFlag {
  reason: string;
  flaggedAt: string;
}

export interface AdminDispute {
  id: string;
  user: string;
  userId: string;
  type: Mode;
  description: string;
  amount: number;
  status: 'open' | 'reviewing' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  updatedAt: string;
  assignedTo: string | null;
  evidence: TicketEvidence[];
  messages: { sender: string; text: string; timestamp: string }[];
  resolution?: string;
}

export interface PlatformFeeStructure {
  ridePercent: number;
  shopPercent: number;
  eatPercent: number;
  errandsPercent: number;
  proDiscountPercent: number;
  effectiveDate: string;
}

export interface PromoCode {
  id: string;
  code: string;
  discountPercent: number;
  description: string;
  usageLimit: number;
  usedCount: number;
  expiry: string;
  active: boolean;
}

export interface UCPDashboardMetrics {
  activeMerchants: number;
  totalUCPOrders: number;
  syncErrors: number;
  lastSync: string;
  errors: { merchantId: string; error: string; timestamp: string }[];
}

export interface FlaggedContent {
  id: string;
  type: 'review' | 'product' | 'user';
  content: string;
  user: string;
  target: string;
  flagReason: string;
  flaggedAt: string;
  status: 'pending' | 'approved' | 'removed';
}

// ============================================
// Enhanced Vendor (P2P) Dashboard Types
// ============================================

export interface VendorProfile {
  id: string;
  name: string;
  logoUrl?: string;
  rating: number;
  totalSales: number;
  phone: string;
  email: string;
  bio: string;
  verified: boolean;
  location: string;
  createdAt: string;
}

export interface VendorListing {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  status: 'active' | 'sold' | 'draft' | 'archived';
  views: number;
  favorites: number;
  createdAt: string;
  lastUpdated: string;
}

export interface VendorInboxMessage {
  id: string;
  buyer: { name: string; phone: string };
  message: string;
  listingId: string;
  listingName: string;
  timestamp: string;
  read: boolean;
}

export interface VendorOrder {
  id: string;
  buyer: string;
  buyerPhone: string;
  listing: string;
  listingId: string;
  quantity: number;
  total: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'completed' | 'cancelled';
  deliveryAddress: string;
  trackingNumber?: string;
  createdAt: string;
  messages: { sender: string; text: string; timestamp: string }[];
}

export interface VendorEarnings {
  totalEarnings: number;
  pendingPayout: number;
  payouts: { date: string; amount: number; status: string }[];
  nextPayout: string;
  payoutMethod: string;
  payoutDetails: string;
}

// ============================================
// Driver Safety & Compliance Types
// ============================================

export type VerificationStatus = 'pending' | 'approved' | 'rejected' | 'expired' | 'incomplete';

export type SobrietyStatus = 'clear' | 'blocked' | 'under_review';

export type SobrietyTrigger = 'random' | 'report' | 'ai' | 'self';

export type SobrietyResult = 'pass' | 'fail';

export type DocumentType =
  | 'national_id'
  | 'driver_license'
  | 'vehicle_registration'
  | 'insurance'
  | 'roadworthy_certificate'
  | 'vehicle_photo';

export interface VerificationDocument {
  id: string;
  type: DocumentType;
  fileName: string;
  uploadedAt: string;
  status: VerificationStatus;
  verifiedAt?: string;
  rejectedReason?: string;
  expiryDate?: string;
  metadata?: Record<string, string>;
}

export interface DriverVerification {
  id: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  ageVerified: boolean;
  ageVerifiedAt?: string;
  age?: number;
  licenseVerified: boolean;
  licenseVerifiedAt?: string;
  licenseExpiry?: string;
  licenseClass?: string;
  vehicleRegistrationVerified: boolean;
  vehicleRegistrationVerifiedAt?: string;
  vehicleRegistrationExpiry?: string;
  insuranceVerified: boolean;
  insuranceVerifiedAt?: string;
  insuranceExpiry?: string;
  roadworthyVerified: boolean;
  roadworthyVerifiedAt?: string;
  roadworthyExpiry?: string;
  sobrietyStatus: SobrietyStatus;
  sobrietyBlockedUntil?: string;
  sobrietyViolations: number;
  lastSobrietyCheck?: string;
  overallStatus: VerificationStatus;
  documents: VerificationDocument[];
  createdAt: string;
  updatedAt: string;
}

export interface SobrietyCheck {
  id: string;
  driverId: string;
  driverName: string;
  reactionTimeMs: number | null;
  result: SobrietyResult | null;
  status: 'pending' | 'completed';
  blockedUntil?: string;
  triggeredBy: SobrietyTrigger;
  reportedBy?: string;
  reportReason?: string;
  createdAt: string;
}

export interface SobrietyDeclaration {
  id: string;
  driverId: string;
  confirmed: boolean;
  declaredAt: string;
  expiresAt: string;
}

export interface VehicleDocumentUpload {
  id: string;
  type: DocumentType;
  label: string;
  fileName?: string;
  status: VerificationStatus;
  iconName: string;
}

export interface SobrietyCheckResult {
  passed: boolean;
  reactionTimeMs: number;
  blockedUntil?: string;
  message: string;
}

export type SafetyReportType = 'intoxication' | 'reckless_driving' | 'misconduct' | 'other';

export interface DriverSafetyReport {
  id: string;
  passengerId: string;
  passengerName: string;
  driverId: string;
  driverName: string;
  type: SafetyReportType;
  description: string;
  rideId?: string;
  status: 'open' | 'investigating' | 'cleared' | 'penalized' | 'closed';
  createdAt: string;
  updatedAt: string;
}

export interface DriverBlockInfo {
  blocked: boolean;
  reason: string;
  blockedUntil: string | null;
  remaining: string | null;
  isPermanent: boolean;
}

// ============================================
// Worker (Job Board) Types
// ============================================
export interface Job {
  id: string;
  title: string;
  employer: string;
  location: string;
  pay: string;
  type: string;
  urgency: 'Urgent' | 'Normal';
  status: 'open' | 'closed' | 'filled';
  description?: string;
  postedAt: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  employer: string;
  status: 'pending' | 'Interview' | 'accepted' | 'rejected';
  appliedAt: string;
}

// ============================================
// Wallet / Analytics / Memories / Kombi / Parcel Types
// ============================================

export interface WalletTransaction {
  id: string;
  type: 'credit' | 'debit' | 'transfer' | 'payment' | 'refund' | 'payout' | 'topup';
  amount: number;
  currency: 'USD' | 'ZiG';
  description: string;
  category?: string;
  counterparty?: string;
  method?: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: string;
  title: string;
  description?: string;
  amount: number;
  currency: 'USD' | 'ZiG';
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  date: string;
  counterparty?: string;
}

export interface Memory {
  id: string;
  title: string;
  description: string;
  category: 'milestone' | 'photo' | 'event' | 'note' | 'achievement';
  date: string;
  photoUrl?: string;
  icon?: string;
  color?: string;
}

export interface KombiRoute {
  id: string;
  name: string;
  from: string;
  to: string;
  stops: string[];
  departureTime: string;
  arrivalTime: string;
  priceUsd: number;
  priceZig: number;
  availableSeats: number;
  operator: string;
  duration: string;
  status: 'scheduled' | 'on_time' | 'delayed' | 'arrived';
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  sender: { name: string; phone: string; address: string };
  recipient: { name: string; phone: string; address: string };
  item: { description: string; weight: number; category: string; value: number };
  status: 'pending' | 'pickup' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'exception';
  timeline: { status: string; timestamp: string; location: string }[];
  carrier: string;
  estimatedDelivery: string;
  createdAt: string;
}

declare module 'react-native' {
  interface ViewStyle {
    textShadow?: string;
  }
  interface TextStyle {
    textShadow?: string;
  }
}
