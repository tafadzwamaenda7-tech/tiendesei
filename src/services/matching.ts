import { findNearbyDrivers, haversineDistance, GeoPoint } from './geohash';

export interface MatchScore {
  providerId: string;
  providerName: string;
  score: number;
  breakdown: Record<string, number>;
}

export interface RideMatchCandidate {
  providerId: string;
  name: string;
  rating: number;
  vehicle: string;
  distanceKm: number;
  etaMinutes: number;
  score: number;
  fare: number;
}

export interface ShopMatchCandidate {
  providerId: string;
  name: string;
  relevanceScore: number;
  popularityScore: number;
  personalizationScore: number;
  socialScore: number;
  price: number;
  rating: number;
  deliveryTime: string;
  trustScore: number;
  score: number;
}

export interface EatMatchCandidate {
  providerId: string;
  name: string;
  distanceKm: number;
  rating: number;
  deliveryTimeMin: number;
  cuisineMatch: number;
  promotionScore: number;
  score: number;
}

export interface ErrandMatchCandidate {
  providerId: string;
  name: string;
  proximityScore: number;
  ratingScore: number;
  skillMatch: number;
  availabilityScore: number;
  reliabilityScore: number;
  responseTimeScore: number;
  priceScore: number;
  score: number;
}

export interface BusinessMatchCandidate {
  providerId: string;
  name: string;
  ratingScore: number;
  proximityScore: number;
  credentialsScore: number;
  availabilityScore: number;
  priceScore: number;
  score: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

const RIDE_WEIGHTS = {
  proximity: 0.35,
  rating: 0.25,
  availability: 0.2,
  vehicleCapacity: 0.1,
  responseTime: 0.1,
};
const SHOP_WEIGHTS = {
  price: 0.4,
  rating: 0.25,
  deliveryTime: 0.15,
  trustScore: 0.1,
  userPreference: 0.1,
};
const EAT_WEIGHTS = {
  distance: 0.3,
  rating: 0.25,
  deliveryTime: 0.2,
  cuisineMatch: 0.15,
  promotion: 0.1,
};
const ERRAND_WEIGHTS = {
  proximity: 0.25,
  rating: 0.2,
  skillMatch: 0.2,
  availability: 0.15,
  reliability: 0.1,
  responseTime: 0.05,
  price: 0.05,
};
const BUSINESS_WEIGHTS = {
  rating: 0.3,
  proximity: 0.25,
  credentials: 0.2,
  availability: 0.15,
  price: 0.1,
};

export function matchRideDrivers(
  userLocation: GeoPoint,
  drivers: {
    id: string;
    name: string;
    rating: number;
    vehicle: string;
    lat: number;
    lng: number;
    available: boolean;
    totalRides: number;
    responseTimeMin?: number;
  }[],
  radiusKm = 5,
  preferredVehicle?: string
): RideMatchCandidate[] {
  const nearby = findNearbyDrivers(userLocation, drivers, radiusKm);
  const maxDist = nearby.length > 0 ? Math.max(...nearby.map((d) => d.distanceKm)) : 1;

  return nearby
    .map((d) => {
      const proxScore = maxDist > 0 ? 1 - d.distanceKm / maxDist : 1;
      const ratingScore = d.rating / 5.0;
      const availScore = d.available ? 1 : 0;
      const vehicleScore = preferredVehicle && d.vehicle.includes(preferredVehicle) ? 1 : 0.5;
      const responseScore = 0.8;

      const score =
        RIDE_WEIGHTS.proximity * proxScore +
        RIDE_WEIGHTS.rating * ratingScore +
        RIDE_WEIGHTS.availability * availScore +
        RIDE_WEIGHTS.vehicleCapacity * vehicleScore +
        RIDE_WEIGHTS.responseTime * responseScore;

      return {
        providerId: d.driverId,
        name: d.name,
        rating: d.rating,
        vehicle: d.vehicle,
        distanceKm: d.distanceKm,
        etaMinutes: d.etaMinutes,
        score: Math.round(score * 1000) / 1000,
        fare: 0,
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function matchShopProducts(
  products: {
    id: string;
    vendor: string;
    price: { usd: number };
    rating: number;
    reviewsCount: number;
    source: string;
    inStock: boolean;
    deliveryTime?: string;
  }[],
  searchQuery?: string,
  userHistory: string[] = [],
  friendsRated: string[] = []
): ShopMatchCandidate[] {
  const maxPrice = products.length > 0 ? Math.max(...products.map((p) => p.price.usd)) : 1;
  const maxReviews = products.length > 0 ? Math.max(...products.map((p) => p.reviewsCount)) : 1;
  const maxRelevance = 1;

  return products
    .filter((p) => p.inStock)
    .map((p) => {
      const relevanceScore = searchQuery
        ? p.vendor.toLowerCase().includes(searchQuery.toLowerCase())
          ? 0.8
          : 0.3
        : 0.5;
      const popularityScore =
        (p.rating / 5.0) * 0.5 + (maxReviews > 0 ? (p.reviewsCount / maxReviews) * 0.5 : 0);
      const personalizationScore = userHistory.includes(p.id) ? 0.8 : 0.3;
      const socialScore = friendsRated.includes(p.id) ? 0.7 : 0.3;
      const trustScore = p.source === 'formal' ? 0.9 : p.source === 'vendor' ? 0.7 : 0.5;
      const priceScore = maxPrice > 0 ? 1 - p.price.usd / maxPrice : 0.5;

      const deliveryTimeScore =
        typeof p.deliveryTime === 'string'
          ? Math.max(0, 1 - (parseInt(p.deliveryTime) || 30) / 60)
          : 0.5;
      const userPrefScore = userHistory.includes(p.id) ? 0.8 : 0.3;

      const score =
        SHOP_WEIGHTS.price * clamp01(priceScore) +
        SHOP_WEIGHTS.rating * clamp01(popularityScore) +
        SHOP_WEIGHTS.deliveryTime * clamp01(deliveryTimeScore) +
        SHOP_WEIGHTS.trustScore * clamp01(trustScore) +
        SHOP_WEIGHTS.userPreference * clamp01(userPrefScore);

      return {
        providerId: p.id,
        name: p.vendor,
        relevanceScore,
        popularityScore,
        personalizationScore,
        socialScore,
        price: p.price.usd,
        rating: p.rating,
        deliveryTime: '',
        trustScore,
        score: Math.round(score * 1000) / 1000,
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function matchEatRestaurants(
  userLocation: GeoPoint,
  restaurants: {
    id: string;
    name: string;
    rating: number;
    cuisine: string;
    deliveryTime: string;
    deliveryFee: number;
    promotion?: string;
    lat?: number;
    lng?: number;
  }[],
  preferredCuisine?: string
): EatMatchCandidate[] {
  const maxDist = 10;
  const minDeliveryTime = 10;
  const maxDeliveryTime = 60;

  return restaurants
    .map((r) => {
      const dist =
        r.lat && r.lng
          ? haversineDistance(userLocation, { lat: r.lat, lng: r.lng })
          : 3 + Math.random() * 5;
      const distScore = maxDist > 0 ? 1 - dist / maxDist : 0.5;
      const ratingScore = r.rating / 5.0;

      const deliveryMin = parseInt(r.deliveryTime) || 30;
      const deliveryScore =
        maxDeliveryTime > minDeliveryTime
          ? 1 - (deliveryMin - minDeliveryTime) / (maxDeliveryTime - minDeliveryTime)
          : 0.5;

      const cuisineScore = preferredCuisine
        ? r.cuisine.toLowerCase().includes(preferredCuisine.toLowerCase())
          ? 1
          : 0
        : 0.5;

      const promoScore = r.promotion ? 1 : 0;

      const score =
        EAT_WEIGHTS.distance * clamp01(distScore) +
        EAT_WEIGHTS.rating * clamp01(ratingScore) +
        EAT_WEIGHTS.deliveryTime * clamp01(deliveryScore) +
        EAT_WEIGHTS.cuisineMatch * cuisineScore +
        EAT_WEIGHTS.promotion * promoScore;

      return {
        providerId: r.id,
        name: r.name,
        distanceKm: Math.round(dist * 10) / 10,
        rating: r.rating,
        deliveryTimeMin: deliveryMin,
        cuisineMatch: cuisineScore,
        promotionScore: promoScore,
        score: Math.round(score * 1000) / 1000,
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function matchErrandTaskers(
  taskerLocation: GeoPoint,
  taskers: {
    id: string;
    name: string;
    rating: number;
    totalTasks: number;
    skills: string[];
    availability: string;
    verified: boolean;
    bio: string;
    lat?: number;
    lng?: number;
  }[],
  requiredSkills: string[] = []
): ErrandMatchCandidate[] {
  const maxDist = 15;
  const maxTasks = taskers.length > 0 ? Math.max(...taskers.map((t) => t.totalTasks)) : 1;

  return taskers
    .map((t) => {
      const dist =
        t.lat && t.lng
          ? haversineDistance(taskerLocation, { lat: t.lat, lng: t.lng })
          : 2 + Math.random() * 8;
      const distScore = maxDist > 0 ? 1 - dist / maxDist : 0.5;
      const ratingScore = t.rating / 5.0;

      const skillMatch =
        requiredSkills.length > 0
          ? requiredSkills.filter((s) =>
              t.skills.some((ts) => ts.toLowerCase().includes(s.toLowerCase()))
            ).length / requiredSkills.length
          : 0.5;

      const availHour = new Date().getHours();
      const availScore =
        t.availability.includes(`${availHour}`) || t.availability === 'Available 24/7' ? 1 : 0.5;
      const reliabilityScore = maxTasks > 0 ? Math.min(1, t.totalTasks / maxTasks) : 0.5;
      const responseScore = t.verified ? 0.9 : 0.5;
      const priceScore = 0.7;

      const score =
        ERRAND_WEIGHTS.proximity * clamp01(distScore) +
        ERRAND_WEIGHTS.rating * clamp01(ratingScore) +
        ERRAND_WEIGHTS.skillMatch * clamp01(skillMatch) +
        ERRAND_WEIGHTS.availability * clamp01(availScore) +
        ERRAND_WEIGHTS.reliability * clamp01(reliabilityScore) +
        ERRAND_WEIGHTS.responseTime * responseScore +
        ERRAND_WEIGHTS.price * priceScore;

      return {
        providerId: t.id,
        name: t.name,
        proximityScore: distScore,
        ratingScore,
        skillMatch,
        availabilityScore: availScore,
        reliabilityScore,
        responseTimeScore: responseScore,
        priceScore,
        score: Math.round(score * 1000) / 1000,
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function matchBusinessProviders(
  userLocation: GeoPoint,
  providers: {
    id: string;
    name: string;
    rating: number;
    credentials: string[];
    verified: boolean;
    availability: string;
    price: number;
    lat?: number;
    lng?: number;
  }[]
): BusinessMatchCandidate[] {
  const maxDist = 20;
  const maxPrice = providers.length > 0 ? Math.max(...providers.map((p) => p.price)) : 1;

  return providers
    .map((p) => {
      const dist =
        p.lat && p.lng
          ? haversineDistance(userLocation, { lat: p.lat, lng: p.lng })
          : 5 + Math.random() * 10;
      const distScore = maxDist > 0 ? 1 - dist / maxDist : 0.5;
      const ratingScore = p.rating / 5.0;
      const credScore = p.verified ? (p.credentials.length > 0 ? 1 : 0.7) : 0.3;
      const availScore = p.availability.includes('Available') ? 1 : 0.5;
      const priceScore = maxPrice > 0 ? 1 - p.price / maxPrice : 0.5;

      const score =
        BUSINESS_WEIGHTS.rating * clamp01(ratingScore) +
        BUSINESS_WEIGHTS.proximity * clamp01(distScore) +
        BUSINESS_WEIGHTS.credentials * credScore +
        BUSINESS_WEIGHTS.availability * clamp01(availScore) +
        BUSINESS_WEIGHTS.price * priceScore;

      return {
        providerId: p.id,
        name: p.name,
        ratingScore,
        proximityScore: distScore,
        credentialsScore: credScore,
        availabilityScore: availScore,
        priceScore,
        score: Math.round(score * 1000) / 1000,
      };
    })
    .sort((a, b) => b.score - a.score);
}
