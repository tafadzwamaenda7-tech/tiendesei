import {
  TriggerDefinition,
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

// ── TRIGGER ENGINE (Section 27) ──
export const TRIGGER_DEFINITIONS: TriggerDefinition[] = [
  {
    id: 'TRIGGER-001',
    event: 'worker.clocked_in',
    condition: '>15 mins late',
    action: 'Alert owner, mark late',
    notified: ['Owner'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-002',
    event: 'worker.clocked_out',
    condition: 'Before scheduled end',
    action: 'Alert owner, mark early departure',
    notified: ['Owner'],
    priority: 'Medium',
  },
  {
    id: 'TRIGGER-003',
    event: 'task.completed',
    condition: 'Task marked completed',
    action: 'Send completion notification',
    notified: ['Client'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-004',
    event: 'worker.missed_shift',
    condition: 'No clock-in within 30 mins',
    action: 'Alert owner, mark missed',
    notified: ['Owner'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-005',
    event: 'subaccount.low_balance',
    condition: 'Balance <10% initial',
    action: 'Alert owner to top up',
    notified: ['Owner'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-006',
    event: 'subaccount.limit_exceeded',
    condition: 'Tries to spend over daily limit',
    action: 'Block transaction, alert owner',
    notified: ['Owner', 'Worker'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-007',
    event: 'subaccount.approval_needed',
    condition: 'Attempts spend at unapproved vendor',
    action: 'Request owner approval',
    notified: ['Owner'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-008',
    event: 'subaccount.approved',
    condition: 'Owner approves request',
    action: 'Release funds to vendor',
    notified: ['Worker'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-009',
    event: 'driver.sobriety_failed',
    condition: 'Fails random sobriety check',
    action: 'Block driver, alert fleet owner & admin',
    notified: ['Fleet Owner', 'Admin'],
    priority: 'Critical',
  },
  {
    id: 'TRIGGER-010',
    event: 'driver.license_expired',
    condition: 'License expires in 30 days',
    action: 'Alert driver and fleet owner to renew',
    notified: ['Driver', 'Fleet Owner'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-011',
    event: 'vehicle.registration_expired',
    condition: 'Registration expires in 30 days',
    action: 'Alert driver and fleet owner to renew',
    notified: ['Driver', 'Fleet Owner'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-012',
    event: 'order.placed',
    condition: 'New order placed',
    action: 'Notify provider',
    notified: ['Provider'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-013',
    event: 'order.delayed',
    condition: 'Delay beyond estimated delivery time',
    action: 'Alert client and support',
    notified: ['Client', 'Support'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-014',
    event: 'ride.accepted',
    condition: 'Driver accepts ride',
    action: 'Notify client with driver details',
    notified: ['Client'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-015',
    event: 'ride.completed',
    condition: 'Ride completed',
    action: 'Send receipt, request rating',
    notified: ['Client', 'Driver'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-016',
    event: 'account.deleted',
    condition: 'User deletes account',
    action: 'Log deletion, anonymize data, schedule permanent deletion',
    notified: ['Admin'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-017',
    event: 'client.inactive',
    condition: 'No app usage in 30 days',
    action: 'Send re-engagement SMS/email',
    notified: ['Client'],
    priority: 'Medium',
  },
  {
    id: 'TRIGGER-018',
    event: 'provider.low_rating',
    condition: 'Rating drops below 4.0',
    action: 'Alert admin, suggest coaching',
    notified: ['Admin', 'Provider'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-019',
    event: 'inventory.low_stock',
    condition: 'Stock < threshold (5 units)',
    action: 'Alert shop owner to reorder',
    notified: ['Shop Owner'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-020',
    event: 'payment.failed',
    condition: 'Payment fails',
    action: 'Alert user and provider, suggest alternative',
    notified: ['User', 'Provider'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-021',
    event: 'shift.created',
    condition: 'New shift created',
    action: 'Notify worker, add to calendar',
    notified: ['Worker'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-022',
    event: 'shift.confirmed',
    condition: 'Worker confirms shift',
    action: 'Update schedule, notify owner',
    notified: ['Owner'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-023',
    event: 'shift.declined',
    condition: 'Worker declines shift',
    action: 'Notify owner, find replacement',
    notified: ['Owner'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-024',
    event: 'shift.starts_soon',
    condition: 'Shift starts in 30 minutes',
    action: 'Send reminder',
    notified: ['Worker'],
    priority: 'Medium',
  },
  {
    id: 'TRIGGER-025',
    event: 'shift.missed',
    condition: "Worker doesn't clock in on time",
    action: 'Alert owner, mark as missed',
    notified: ['Owner'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-026',
    event: 'driver.availability.set',
    condition: 'Driver sets availability',
    action: 'Update matching algorithm',
    notified: ['System'],
    priority: 'Low',
  },
  {
    id: 'TRIGGER-027',
    event: 'driver.peak_hours.suggested',
    condition: 'AI suggests peak hours',
    action: 'Send suggestion notification',
    notified: ['Driver'],
    priority: 'Low',
  },
  {
    id: 'TRIGGER-028',
    event: 'schedule.optimized',
    condition: 'AI optimizes fleet schedule',
    action: 'Send optimization suggestions',
    notified: ['Fleet Owner'],
    priority: 'Low',
  },
  {
    id: 'TRIGGER-029',
    event: 'tasker.availability.set',
    condition: 'Tasker sets availability',
    action: 'Update proactive matching',
    notified: ['System'],
    priority: 'Low',
  },
  {
    id: 'TRIGGER-030',
    event: 'task.predicted',
    condition: 'AI predicts task demand',
    action: 'Send proactive match notification',
    notified: ['Tasker'],
    priority: 'Low',
  },
  {
    id: 'TRIGGER-031',
    event: 'offline.actions.pending',
    condition: 'User has pending offline actions',
    action: 'Remind user to sync when online',
    notified: ['User'],
    priority: 'Medium',
  },
  {
    id: 'TRIGGER-032',
    event: 'driver.mismatched.vehicle',
    condition: 'Driver tries to accept mismatched request',
    action: 'Notify driver, suggest alternative',
    notified: ['Driver'],
    priority: 'Medium',
  },
  {
    id: 'TRIGGER-033',
    event: 'merchant.cross.sell',
    condition: 'Shop customer also orders food',
    action: 'Suggest cross-sell bundle',
    notified: ['Merchant'],
    priority: 'Low',
  },
  {
    id: 'TRIGGER-034',
    event: 'feedback.voted',
    condition: 'Feedback reaches 100 upvotes',
    action: 'Prioritize for development',
    notified: ['Admin'],
    priority: 'Low',
  },
  {
    id: 'TRIGGER-035',
    event: 'notification.fatigue',
    condition: 'High notification dismiss rate',
    action: 'Reduce notification frequency',
    notified: ['System'],
    priority: 'Low',
  },
  {
    id: 'TRIGGER-036',
    event: 'search.frustration',
    condition: 'Multiple searches with no results',
    action: 'Suggest alternative searches',
    notified: ['User'],
    priority: 'Low',
  },
  {
    id: 'TRIGGER-037',
    event: 'onboarding.stuck',
    condition: 'Onboarding not completed',
    action: 'Send reminder with help',
    notified: ['User'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-038',
    event: 'driver.peak.opportunity',
    condition: 'Driver offline during peak demand',
    action: 'Suggest going online',
    notified: ['Driver'],
    priority: 'Low',
  },
  {
    id: 'TRIGGER-039',
    event: 'worker.offboarding_initiated',
    condition: 'Offboarding started',
    action: 'Check pending tasks, sub-account balance',
    notified: ['Owner'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-040',
    event: 'worker.offboarding_complete',
    condition: 'All offboarding checks complete',
    action: 'Deactivate worker account',
    notified: ['Owner', 'Worker'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-041',
    event: 'provider.time_off',
    condition: 'Provider sets time-off',
    action: 'Update status, hide from feed',
    notified: ['Users'],
    priority: 'Medium',
  },
  {
    id: 'TRIGGER-042',
    event: 'price.drop',
    condition: 'Price drops below target',
    action: 'Notify user',
    notified: ['User'],
    priority: 'Low',
  },
  {
    id: 'TRIGGER-043',
    event: 'waitlist.restock',
    condition: 'Item restocks',
    action: 'Notify waitlist users in order',
    notified: ['User'],
    priority: 'Medium',
  },
  {
    id: 'TRIGGER-044',
    event: 'subscription.due',
    condition: 'Subscription order is due',
    action: 'Auto-create order',
    notified: ['User'],
    priority: 'Low',
  },
  {
    id: 'TRIGGER-055',
    event: 'kombi.stop_approaching',
    condition: 'Kombi 2 minutes from user stop',
    action: 'Send notification to user',
    notified: ['User'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-056',
    event: 'kombi.seat_released',
    condition: 'Passenger alights at stop',
    action: 'Notify waitlisted users',
    notified: ['Waitlisted Users'],
    priority: 'Medium',
  },
  {
    id: 'TRIGGER-057',
    event: 'delivery.weight_calculated',
    condition: 'Total weight calculated',
    action: 'Suggest vehicle type',
    notified: ['System'],
    priority: 'Low',
  },
  {
    id: 'TRIGGER-058',
    event: 'delivery.assigned',
    condition: 'Driver assigned to delivery',
    action: 'Send notification to user',
    notified: ['User'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-059',
    event: 'delivery.picked_up',
    condition: 'Driver picks up items',
    action: 'Send notification to user',
    notified: ['User'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-060',
    event: 'delivery.out_for_delivery',
    condition: 'Driver en route',
    action: 'Send notification to user',
    notified: ['User'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-061',
    event: 'delivery.delivered',
    condition: 'Delivery completed',
    action: 'Upload proof, request rating',
    notified: ['User', 'Provider'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-062',
    event: 'delivery.insurance_claimed',
    condition: 'Insurance claim filed',
    action: 'Process claim',
    notified: ['Admin'],
    priority: 'High',
  },
  {
    id: 'TRIGGER-063',
    event: 'pool.match_found',
    condition: '2+ passengers matched for pool ride',
    action: 'Notify passengers',
    notified: ['Passengers'],
    priority: 'Medium',
  },
  {
    id: 'TRIGGER-064',
    event: 'scheduled_ride.reminder_24h',
    condition: '24 hours before scheduled ride',
    action: 'Send reminder',
    notified: ['User'],
    priority: 'Medium',
  },
  {
    id: 'TRIGGER-065',
    event: 'scheduled_ride.reminder_1h',
    condition: '1 hour before scheduled ride',
    action: 'Send reminder',
    notified: ['User'],
    priority: 'Medium',
  },
];

export function getTriggerDefinition(event: TriggerEvent): TriggerDefinition | undefined {
  return TRIGGER_DEFINITIONS.find((t) => t.event === event);
}

let triggerCounter = 0;

function uniqueSuffix(): string {
  triggerCounter = (triggerCounter + 1) % 1296;
  return `${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${triggerCounter.toString(36).toUpperCase()}`;
}

export function executeTrigger(event: TriggerEvent, details: Record<string, any>): TriggerLog {
  const def = getTriggerDefinition(event);
  return {
    id: `TL-${uniqueSuffix()}`,
    triggerId: def?.id ?? 'UNKNOWN',
    event,
    condition: def?.condition ?? '',
    action: def?.action ?? '',
    result: def ? 'success' : 'skipped',
    details,
    executedAt: new Date().toISOString(),
  };
}

// ── ACCOUNT DELETION (Section 7.15) ──
export function createDeletionRequest(
  userId: string,
  reason: string,
  feedback?: string
): AccountDeletionRequest {
  const now = new Date();
  const scheduled = new Date(now);
  scheduled.setDate(scheduled.getDate() + 30);
  return {
    id: `DEL-${uniqueSuffix()}`,
    userId,
    reason,
    feedback,
    status: 'pending',
    requestedAt: now.toISOString(),
    scheduledDeletionAt: scheduled.toISOString(),
  };
}

export function createDeletionLog(userId: string, action: string, details: string): DeletionLog {
  return {
    id: `DL-${uniqueSuffix()}`,
    userId,
    action,
    details,
    createdAt: new Date().toISOString(),
  };
}

export function anonymizeUserData(user: {
  name: string;
  email: string;
  phone: string;
  photoUrl?: string;
}): { name: string; email: string; phone: string; photoUrl?: string } {
  const suffix = Math.random().toString(36).substring(2, 7).toUpperCase();
  return {
    name: 'Deleted User',
    email: `deleted_${suffix}@tiendesei.com`,
    phone: `deleted_${suffix}`,
    photoUrl: undefined,
  };
}

// ── SCREEN VIBES (Section 12) ──
export const VIBE_CONFIGS: VibeConfig[] = [
  {
    id: 'classic',
    label: 'Classic',
    icon: 'star',
    primaryColor: '#00695C',
    secondaryColor: '#B2DFDB',
    backgroundColor: '#F5F5F5',
    surfaceColor: '#FFFFFF',
    textColor: '#212121',
    description: 'Default Tiendesei look',
  },
  {
    id: 'anime',
    label: 'Anime',
    icon: 'sparkles',
    primaryColor: '#EC4899',
    secondaryColor: '#F472B6',
    backgroundColor: '#FDF2F8',
    surfaceColor: '#FFFFFF',
    textColor: '#1E1B4B',
    description: 'Japanese anime-inspired',
  },
  {
    id: 'church',
    label: 'Church',
    icon: 'church',
    primaryColor: '#B45309',
    secondaryColor: '#D97706',
    backgroundColor: '#FFFBEB',
    surfaceColor: '#FFFFFF',
    textColor: '#451A03',
    description: 'Warm, reverent, spiritual',
  },
  {
    id: 'running',
    label: 'Running',
    icon: 'flash',
    primaryColor: '#4CAF50',
    secondaryColor: '#F97316',
    backgroundColor: '#E8F5E9',
    surfaceColor: '#FFFFFF',
    textColor: '#431407',
    description: 'Energetic, sporty',
  },
  {
    id: 'holiday',
    label: 'Holiday',
    icon: 'snow',
    primaryColor: '#D32F2F',
    secondaryColor: '#2E7D32',
    backgroundColor: '#FFEBEE',
    surfaceColor: '#FFFFFF',
    textColor: '#450A0A',
    description: 'Festive, joyful',
  },
  {
    id: 'big_event',
    label: 'Big Event',
    icon: 'gift',
    primaryColor: '#004D40',
    secondaryColor: '#004D40',
    backgroundColor: '#E0F2F1',
    surfaceColor: '#FFFFFF',
    textColor: '#2E1065',
    description: 'Celebratory, bold',
  },
  {
    id: 'night',
    label: 'Night Mode',
    icon: 'moon',
    primaryColor: '#1E3A8A',
    secondaryColor: '#3B82F6',
    backgroundColor: '#212121',
    surfaceColor: '#1E293B',
    textColor: '#EEEEEE',
    description: 'Dark, calming, for nighttime',
  },
  {
    id: 'spring',
    label: 'Spring',
    icon: 'flower',
    primaryColor: '#2E7D32',
    secondaryColor: '#4ADE80',
    backgroundColor: '#E8F5E9',
    surfaceColor: '#FFFFFF',
    textColor: '#052E16',
    description: 'Fresh, floral',
  },
  {
    id: 'fire',
    label: 'Fire',
    icon: 'flame',
    primaryColor: '#D32F2F',
    secondaryColor: '#F97316',
    backgroundColor: '#FFEBEE',
    surfaceColor: '#FFFFFF',
    textColor: '#450A0A',
    description: 'Bold, energetic',
  },
  {
    id: 'ocean',
    label: 'Ocean',
    icon: 'water',
    primaryColor: '#00897B',
    secondaryColor: '#06B6D4',
    backgroundColor: '#E0F2F1',
    surfaceColor: '#FFFFFF',
    textColor: '#164E63',
    description: 'Calming, cool',
  },
  {
    id: 'nature',
    label: 'Nature',
    icon: 'leaf',
    primaryColor: '#2E7D32',
    secondaryColor: '#10B981',
    backgroundColor: '#E8F5E9',
    surfaceColor: '#FFFFFF',
    textColor: '#064E3B',
    description: 'Earthy, grounded',
  },
  {
    id: 'rainbow',
    label: 'Rainbow',
    icon: 'color-palette',
    primaryColor: '#004D40',
    secondaryColor: '#EC4899',
    backgroundColor: '#E0F2F1',
    surfaceColor: '#FFFFFF',
    textColor: '#2E1065',
    description: 'Colorful, inclusive',
  },
  {
    id: 'unicorn',
    label: 'Unicorn',
    icon: 'sparkles',
    primaryColor: '#004D40',
    secondaryColor: '#EC4899',
    backgroundColor: '#FAF5FF',
    surfaceColor: '#FFFFFF',
    textColor: '#3B0764',
    description: 'Magical, whimsical',
  },
  {
    id: 'gaming',
    label: 'Gaming',
    icon: 'game-controller',
    primaryColor: '#80CBC4',
    secondaryColor: '#004D40',
    backgroundColor: '#212121',
    surfaceColor: '#1E293B',
    textColor: '#E0E0E0',
    description: 'Gamer-inspired, immersive',
  },
];

export function getVibeConfig(vibe: ScreenVibe): VibeConfig {
  return VIBE_CONFIGS.find((v) => v.id === vibe) ?? VIBE_CONFIGS[0];
}

// ── RECEIPT PERSONALIZATION (Section 11) ──
export function createDefaultReceiptPersonalization(sellerName: string): ReceiptPersonalization {
  return {
    defaultMessage: `Thank you for shopping with us, {customer_name}! Come back soon. — ${sellerName}`,
    showWorkerName: true,
    showWorkerPhoto: true,
    handwrittenSignature: true,
    thankYouAnimation: 'sparkles',
    receiptTheme: 'warm',
  };
}

export function personalizeReceiptMessage(
  template: string,
  customerName: string,
  sellerName: string
): string {
  return template.replace('{customer_name}', customerName).replace('{seller_name}', sellerName);
}

// ── SCHEDULING (Section 28) ──
export function createShift(
  ownerId: string,
  workerId: string,
  date: string,
  startTime: string,
  endTime: string,
  role: string
): Shift {
  return {
    id: `SH-${Date.now().toString(36).toUpperCase()}`,
    ownerId,
    workerId,
    date,
    startTime,
    endTime,
    role,
    status: 'pending',
  };
}

export function confirmShift(shift: Shift): Shift {
  return { ...shift, status: 'confirmed', confirmedAt: new Date().toISOString() };
}

export function declineShift(shift: Shift): Shift {
  return { ...shift, status: 'declined' };
}

export function createDriverAvailability(
  driverId: string,
  days: number[],
  startTime: string,
  endTime: string,
  routes: string[]
): DriverAvailabilityWindow {
  return {
    id: `DA-${Date.now().toString(36).toUpperCase()}`,
    driverId,
    days,
    startTime,
    endTime,
    routes,
  };
}

export function createTaskerAvailability(
  taskerId: string,
  days: number[],
  startTime: string,
  endTime: string,
  categories: string[]
): TaskerAvailability {
  return {
    id: `TA-${Date.now().toString(36).toUpperCase()}`,
    taskerId,
    days,
    startTime,
    endTime,
    categories,
  };
}

// ── GIFT CARDS & LOYALTY (Section 7.1) ──
export function createGiftCard(
  senderId: string,
  recipientPhone: string,
  amountUsd: number
): GiftCard {
  return {
    id: `GC-${Date.now().toString(36).toUpperCase()}`,
    senderId,
    recipientPhone,
    amountUsd,
    code: `GC-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
    status: 'active',
    createdAt: new Date().toISOString(),
  };
}

export function redeemGiftCard(card: GiftCard): GiftCard {
  return { ...card, status: 'redeemed', redeemedAt: new Date().toISOString() };
}

export function getLoyaltyTier(points: number): LoyaltyTier {
  if (points >= 3000) return 'platinum';
  if (points >= 1500) return 'gold';
  if (points >= 500) return 'silver';
  return 'bronze';
}

export function getLoyaltyDiscount(tier: LoyaltyTier): number {
  switch (tier) {
    case 'platinum':
      return 20;
    case 'gold':
      return 15;
    case 'silver':
      return 10;
    default:
      return 5;
  }
}

export function addLoyaltyPoints(account: LoyaltyAccount, points: number): LoyaltyAccount {
  const newPoints = account.points + points;
  return {
    ...account,
    points: newPoints,
    totalPointsEarned: account.totalPointsEarned + points,
    tier: getLoyaltyTier(newPoints),
    updatedAt: new Date().toISOString(),
  };
}

// ── WAITLIST & INVENTORY (Section 3.2) ──
export function joinWaitlist(productId: string, userId: string, variant?: string): WaitlistEntry {
  return {
    id: `WL-${Date.now().toString(36).toUpperCase()}`,
    productId,
    userId,
    variant,
    joinedAt: new Date().toISOString(),
    status: 'waiting',
  };
}

export function notifyWaitlistUser(entry: WaitlistEntry): WaitlistEntry {
  const now = new Date();
  const window = new Date(now);
  window.setHours(window.getHours() + 24);
  return {
    ...entry,
    notifiedAt: now.toISOString(),
    purchaseWindow: window.toISOString(),
    status: 'notified',
  };
}

export function createInventoryReservation(
  productId: string,
  userId: string,
  quantity: number,
  minutes: number = 5
): InventoryReservation {
  const expires = new Date();
  expires.setMinutes(expires.getMinutes() + minutes);
  return {
    id: `IR-${Date.now().toString(36).toUpperCase()}`,
    productId,
    userId,
    quantity,
    expiresAt: expires.toISOString(),
  };
}

// ── ORDER MERGING (Section 3.2) ──
export function createOrderMergeOffer(
  orderId: string,
  existingOrderId: string,
  providerId: string,
  providerName: string
): OrderMergeOffer {
  const expires = new Date();
  expires.setMinutes(expires.getMinutes() + 10);
  return {
    id: `OM-${Date.now().toString(36).toUpperCase()}`,
    orderId,
    existingOrderId,
    providerId,
    providerName,
    offeredAt: new Date().toISOString(),
    expiresAt: expires.toISOString(),
    status: 'pending',
  };
}

// ── SERVICE PACKAGES (Sections 3.3/3.4) ──
export function createServicePackage(
  providerId: string,
  providerType: ServicePackage['providerType'],
  name: string,
  description: string,
  priceUsd: number,
  includedItems: string[],
  discountPct: number = 0
): ServicePackage {
  return {
    id: `SP-${Date.now().toString(36).toUpperCase()}`,
    providerId,
    providerType,
    name,
    description,
    priceUsd,
    includedItems,
    discountPct,
    active: true,
    createdAt: new Date().toISOString(),
  };
}

// ── SUBSCRIPTION ORDERS (Section 3.2) ──
export function createSubscriptionOrder(
  userId: string,
  providerId: string,
  items: { name: string; qty: number; priceUsd: number }[],
  frequency: SubscriptionOrder['frequency']
): SubscriptionOrder {
  const next = new Date();
  if (frequency === 'daily') next.setDate(next.getDate() + 1);
  else if (frequency === 'weekly') next.setDate(next.getDate() + 7);
  else if (frequency === 'monthly') next.setMonth(next.getMonth() + 1);
  return {
    id: `SO-${Date.now().toString(36).toUpperCase()}`,
    userId,
    providerId,
    items,
    frequency,
    nextOrderDate: next.toISOString(),
    status: 'active',
    createdAt: new Date().toISOString(),
  };
}

// ── PRICE ALERTS (Section 3.2) ──
export function createPriceAlert(
  userId: string,
  productId: string,
  productName: string,
  targetPriceUsd: number,
  currentPriceUsd: number
): PriceAlert {
  return {
    id: `PA-${Date.now().toString(36).toUpperCase()}`,
    userId,
    productId,
    productName,
    targetPriceUsd,
    currentPriceUsd,
    createdAt: new Date().toISOString(),
  };
}

export function checkPriceAlertTriggered(alert: PriceAlert, newPriceUsd: number): boolean {
  return newPriceUsd <= alert.targetPriceUsd;
}

// ── MEMORY LANE (Section 17) ──
export function createMemoryLaneEntry(
  userId: string,
  type: MemoryLaneEntry['type'],
  description: string,
  date: string,
  icon: string
): MemoryLaneEntry {
  return {
    id: `ML-${Date.now().toString(36).toUpperCase()}`,
    userId,
    type,
    description,
    date,
    icon,
  };
}

// ── SURPRISE & DELIGHT (Section 19) ──
export function createSurpriseMoment(
  userId: string,
  type: SurpriseMoment['type'],
  description: string,
  valueUsd: number
): SurpriseMoment {
  return {
    id: `SM-${Date.now().toString(36).toUpperCase()}`,
    userId,
    type,
    description,
    valueUsd,
    createdAt: new Date().toISOString(),
    claimed: false,
  };
}

// ── MOOD DETECTION (Section 16) ──
export function detectMoodByTime(): UserMood {
  const h = new Date().getHours();
  if (h < 6) return 'tired';
  if (h < 12) return 'happy';
  if (h < 17) return 'energetic';
  if (h < 21) return 'happy';
  return 'tired';
}

export function createMoodState(
  userId: string,
  mood: UserMood,
  source: MoodState['source']
): MoodState {
  return { userId, mood, detectedAt: new Date().toISOString(), source };
}

// ── PROVIDER TIME-OFF (Section 5) ──
export function createProviderTimeOff(
  providerId: string,
  providerType: ProviderTimeOff['providerType'],
  type: ProviderTimeOff['type'],
  startDate: string,
  endDate: string,
  reason?: string
): ProviderTimeOff {
  return {
    id: `TO-${Date.now().toString(36).toUpperCase()}`,
    providerId,
    providerType,
    type,
    startDate,
    endDate,
    reason,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
}

// ── WORKER OFFBOARDING (Section 5) ──
export function initiateWorkerOffboarding(
  ownerId: string,
  workerId: string,
  workerName: string,
  type: WorkerOffboarding['type'],
  reason: string
): WorkerOffboarding {
  return {
    id: `WO-${Date.now().toString(36).toUpperCase()}`,
    ownerId,
    workerId,
    workerName,
    type,
    reason,
    status: 'initiated',
    pendingTasksReassigned: false,
    subAccountBalanceTransferred: false,
    finalPayoutUsd: 0,
    initiatedAt: new Date().toISOString(),
  };
}

export function completeWorkerOffboarding(
  offboarding: WorkerOffboarding,
  finalPayoutUsd: number
): WorkerOffboarding {
  return {
    ...offboarding,
    status: 'completed',
    pendingTasksReassigned: true,
    subAccountBalanceTransferred: true,
    finalPayoutUsd,
    completedAt: new Date().toISOString(),
  };
}

// ── MULTI-VEHICLE DRIVER (Section 3.1) ──
export function createDriverVehicle(
  driverId: string,
  type: DriverVehicle['type'],
  plate: string,
  make: string,
  model: string
): DriverVehicle {
  return {
    id: `DV-${Date.now().toString(36).toUpperCase()}`,
    driverId,
    type,
    plate,
    make,
    model,
    active: false,
    isDefault: false,
    createdAt: new Date().toISOString(),
  };
}

export function setActiveVehicle(vehicles: DriverVehicle[], vehicleId: string): DriverVehicle[] {
  return vehicles.map((v) => ({ ...v, active: v.id === vehicleId }));
}

export function setDefaultVehicle(
  vehicles: DriverVehicle[],
  vehicleId: string,
  timeOfDay?: DriverVehicle['defaultTimeOfDay']
): DriverVehicle[] {
  return vehicles.map((v) => ({
    ...v,
    isDefault: v.id === vehicleId,
    defaultTimeOfDay: v.id === vehicleId ? timeOfDay : v.defaultTimeOfDay,
  }));
}

// ── TASK DEPENDENCIES (Section 3.4) ──
export function createTaskDependency(
  taskId: string,
  dependentTaskId: string,
  type: TaskDependency['type']
): TaskDependency {
  return {
    id: `TD-${Date.now().toString(36).toUpperCase()}`,
    taskId,
    dependentTaskId,
    type,
    status: 'pending',
  };
}

export function updateDependencyStatus(
  dep: TaskDependency,
  status: TaskDependency['status']
): TaskDependency {
  return { ...dep, status };
}

// ── DYNAMIC GREETINGS (Section 13) ──
export function getTimeBasedGreeting(name: string): DynamicGreeting {
  const h = new Date().getHours();
  if (h < 12)
    return {
      id: 'g-time-morning',
      trigger: 'time',
      message: `Good morning, ${name}! ☀️`,
      icon: 'sunny',
    };
  if (h < 17)
    return {
      id: 'g-time-afternoon',
      trigger: 'time',
      message: `Good afternoon, ${name}! 🌤️`,
      icon: 'partly-sunny',
    };
  return {
    id: 'g-time-evening',
    trigger: 'time',
    message: `Good evening, ${name}! 🌙`,
    icon: 'moon',
  };
}

// ── COMMUNITY VIBES (Section 20) ──
export function getCommunityVibes(usage: Record<ScreenVibe, number>): CommunityVibe[] {
  const total = Object.values(usage).reduce((a, b) => a + b, 0) || 1;
  return (Object.entries(usage) as [ScreenVibe, number][])
    .map(([vibe, count]) => ({
      vibe,
      usageCount: count,
      percentage: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.usageCount - a.usageCount);
}

// ── SOUND & HAPTIC (Section 14) ──
export const DEFAULT_SOUND_SETTINGS: SoundSettings = {
  buttonClick: 'click',
  notification: 'ding',
  orderConfirmation: 'success',
  rideArrival: 'bell',
  paymentSuccess: 'success',
  error: 'soft',
  qrScan: 'beep',
};

export const DEFAULT_HAPTIC_SETTINGS: HapticSettings = {
  buttonTap: true,
  addToCart: true,
  orderPlaced: true,
  toggleSwitch: true,
  notification: true,
  qrScan: true,
};

// ── AVATAR CUSTOMIZATION (Section 15) ──
export function createAvatarCustomization(
  userId: string,
  type: AvatarCustomization['type']
): AvatarCustomization {
  return { userId, type };
}
