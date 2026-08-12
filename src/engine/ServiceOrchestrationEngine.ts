import { Order, Product, WalletTransaction } from '../types';

// --- Types for Orchestration ---
export interface Location {
  latitude: number;
  longitude: number;
}

export type RidePlusMode =
  'STANDARD' | 'CO_PILOT' | 'SHOP_AND_RIDE' | 'ERRAND_RUNNER' | 'CHAIN_TRIP';

export interface RidePlusConfig {
  mode: RidePlusMode;
  packageStop?: Location;
  merchantStop?: string; // Merchant ID
  taskerRequired?: boolean;
  chainLegs?: RidePlusConfig[];
}

export interface PriceBreakdown {
  baseFare: number;
  distanceFare: number;
  timeFare: number;
  surgeMultiplier: number;
  serviceFee: number;
  complexityPremium: number;
  total: number;
}

// --- Geospatial Utilities (Haversine) ---
const toRad = (deg: number) => deg * (Math.PI / 180);
const EARTH_RADIUS_KM = 6371;

export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
};

export const calculateETA = (distanceKm: number, trafficFactor: number = 1.0): number => {
  const avgSpeedKmh = 40;
  return (distanceKm / avgSpeedKmh) * 60 * trafficFactor; // minutes
};

// --- Ride+ Orchestration Logic ---
export const calculateRidePlusFare = (
  routeDistance: number,
  config: RidePlusConfig,
  currentDemand: number
): PriceBreakdown => {
  let base = 5.0;
  let distanceFare = routeDistance * 1.5;
  let timeFare = calculateETA(routeDistance) * 0.2;

  let complexityPremium = 0;
  let serviceFee = 2.0;

  if (config.mode === 'CO_PILOT') {
    complexityPremium += 3.0; // Handling package logic
    serviceFee += 1.5;
  } else if (config.mode === 'SHOP_AND_RIDE') {
    complexityPremium += 4.0; // Syncing with merchant
    serviceFee += 2.0;
  } else if (config.mode === 'ERRAND_RUNNER') {
    complexityPremium += 5.0; // Wait time + Tasker coordination
    serviceFee += 3.0;
  } else if (config.mode === 'CHAIN_TRIP') {
    complexityPremium += 6.0; // Multi-leg logistics
    serviceFee += 4.0;
  }

  const surgeMultiplier = currentDemand > 0.8 ? 1.2 + (currentDemand - 0.8) : 1.0;

  const total = (base + distanceFare + timeFare + complexityPremium + serviceFee) * surgeMultiplier;

  return {
    baseFare: base,
    distanceFare,
    timeFare,
    surgeMultiplier,
    serviceFee,
    complexityPremium,
    total: parseFloat(total.toFixed(2)),
  };
};

export const validateRidePlusFeasibility = (
  mainRouteDistance: number,
  config: RidePlusConfig
): { feasible: boolean; reason?: string } => {
  if (config.mode === 'STANDARD') return { feasible: true };

  if (config.mode === 'CO_PILOT' && config.packageStop) {
    // Simulate detour calculation
    const detourDistance = calculateDistance(0, 0, 1, 1); // Mock offset
    if (detourDistance > mainRouteDistance * 0.3) {
      return { feasible: false, reason: 'Detour too long for combined trip' };
    }
  }

  if (config.mode === 'CHAIN_TRIP' && config.chainLegs) {
    if (config.chainLegs.length > 4) {
      return { feasible: false, reason: 'Maximum 4 legs allowed in chain' };
    }
  }

  return { feasible: true };
};

// --- Shop Intelligence Engine ---
export interface ShopRecommendation {
  productId: string;
  score: number;
  reason: string;
}

export const generateSmartRecommendations = (
  products: Product[],
  userHistory: WalletTransaction[],
  context: {
    timeOfDay: 'morning' | 'afternoon' | 'evening';
    weather: 'sunny' | 'rainy';
    location: Location;
  }
): ShopRecommendation[] => {
  // Hybrid scoring: Popularity + Context + History
  return products
    .slice(0, 10)
    .map((p) => {
      let score = p.rating * 10;
      let reason = 'Popular item';

      // Contextual boosts
      if (context.weather === 'rainy') {
        score += 20;
        reason = 'Great for rainy days';
      }
      if (context.timeOfDay === 'evening') {
        score += 15;
        reason = 'Evening favorite';
      }

      // Collaborative filtering mock
      if (userHistory.some((t) => t.description.includes(p.name))) {
        score += 25;
        reason = 'Because you bought similar items';
      }

      return { productId: p.id, score, reason };
    })
    .sort((a, b) => b.score - a.score);
};

export const calculateGroupBuyDiscount = (participantCount: number, basePrice: number): number => {
  if (participantCount >= 5) return basePrice * 0.7; // 30% off
  if (participantCount >= 3) return basePrice * 0.85; // 15% off
  if (participantCount >= 2) return basePrice * 0.95; // 5% off
  return basePrice;
};

// --- Eat Live Kitchen Engine ---
export type KitchenStage = 'RECEIVED' | 'PREPARING' | 'COOKING' | 'PLATING' | 'READY' | 'PICKED_UP';

export const simulateKitchenProgress = (
  orderId: string,
  onStageChange?: (orderId: string, stage: KitchenStage) => void
): Promise<void> => {
  return new Promise((resolve) => {
    // Simulate stages with random delays
    const stages: KitchenStage[] = ['RECEIVED', 'PREPARING', 'COOKING', 'PLATING', 'READY'];
    let currentStageIndex = 0;

    const interval = setInterval(() => {
      if (currentStageIndex >= stages.length) {
        clearInterval(interval);
        resolve();
        return;
      }

      const stage = stages[currentStageIndex];
      if (onStageChange) onStageChange(orderId, stage);
      currentStageIndex++;
    }, 2000); // 2 seconds per stage for demo
  });
};

export const optimizeDeliveryRoute = (orders: Order[]): Order[] => {
  // Simple nearest-neighbor greedy algorithm for demo
  const withAddress = orders.map(
    (o) => o as Order & { deliveryAddress?: { lat: number; lng: number } }
  );
  return withAddress.sort((a, b) => {
    const distA = calculateDistance(0, 0, a.deliveryAddress?.lat || 0, a.deliveryAddress?.lng || 0);
    const distB = calculateDistance(0, 0, b.deliveryAddress?.lat || 0, b.deliveryAddress?.lng || 0);
    return distA - distB;
  });
};

// --- Errand Bidding Engine ---
export interface Bid {
  id: string;
  taskId: string;
  taskerId: string;
  amount: number;
  eta: number;
  rating: number;
  timestamp: number;
}

export const rankBids = (bids: Bid[]): Bid[] => {
  return bids.sort((a, b) => {
    // Score = (Rating * 20) - (Price * 0.5) - (ETA * 0.2)
    const scoreA = a.rating * 20 - a.amount * 0.5 - a.eta * 0.2;
    const scoreB = b.rating * 20 - b.amount * 0.5 - b.eta * 0.2;
    return scoreB - scoreA; // Higher score is better
  });
};

export const autoAssignTasker = (taskId: string, bids: Bid[]): string | null => {
  if (bids.length === 0) return null;
  const ranked = rankBids(bids);
  return ranked[0].taskerId;
};

// --- Unified Cart & Checkout Logic ---
export const validateCartInventory = (
  cartItems: { productId: string; quantity: number }[],
  products: Product[]
): { valid: boolean; issues: string[] } => {
  const issues: string[] = [];

  cartItems.forEach((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      issues.push(`Product ${item.productId} not found`);
    } else if (!product.inStock) {
      issues.push(`${product.name} is out of stock`);
    }
  });

  return { valid: issues.length === 0, issues };
};

export const calculateUnifiedCheckout = (
  cartItems: any[],
  rideConfig?: RidePlusConfig
): PriceBreakdown => {
  let subtotal = 0;
  cartItems.forEach((item) => {
    subtotal += item.price * item.quantity;
  });

  // Reuse ride fare logic if ride is included
  let rideFare = 0;
  if (rideConfig) {
    const fare = calculateRidePlusFare(5.0, rideConfig, 0.5); // Mock distance
    rideFare = fare.total;
  }

  const tax = subtotal * 0.15;
  const total = subtotal + rideFare + tax;

  return {
    baseFare: subtotal,
    distanceFare: 0,
    timeFare: 0,
    surgeMultiplier: 1,
    serviceFee: rideFare > 0 ? 2.0 : 0,
    complexityPremium: 0,
    total: parseFloat(total.toFixed(2)),
  };
};
