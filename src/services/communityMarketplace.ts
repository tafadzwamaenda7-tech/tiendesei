export type ListingCategory =
  'goods' | 'services' | 'housing' | 'transport' | 'food' | 'events' | 'jobs' | 'pets';
export type ListingStatus = 'active' | 'pending' | 'sold' | 'expired' | 'cancelled';
export type OfferStatus = 'pending' | 'accepted' | 'rejected' | 'countered' | 'withdrawn';
export type ReviewRating = 1 | 2 | 3 | 4 | 5;

export interface CommunityListing {
  listingId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  category: ListingCategory;
  title: string;
  description: string;
  price: number;
  currency: 'USD' | 'ZiG';
  location: string;
  images: string[];
  status: ListingStatus;
  createdAt: string;
  expiresAt: string;
  viewCount: number;
  offerCount: number;
  tags: string[];
  isUrgent: boolean;
  isNegotiable: boolean;
  isVerified: boolean;
}

export interface CommunityOffer {
  offerId: string;
  listingId: string;
  buyerId: string;
  buyerName: string;
  buyerRating: number;
  amount: number;
  message: string;
  status: OfferStatus;
  createdAt: string;
  counterAmount?: number;
  acceptedAt?: string;
}

export interface CommunityReview {
  reviewId: string;
  listingId: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  rating: ReviewRating;
  text: string;
  createdAt: string;
}

export interface CommunityUser {
  userId: string;
  name: string;
  avatar: string;
  rating: number;
  reviewCount: number;
  listingsCount: number;
  completedDeals: number;
  joinedAt: string;
  verifiedBadges: string[];
  bio: string;
}

let listingCounter = 0;
let offerCounter = 0;
let reviewCounter = 0;

function generateListingId(): string {
  listingCounter++;
  return `CL-${Date.now().toString(36).toUpperCase()}-${listingCounter}`;
}
function generateOfferId(): string {
  offerCounter++;
  return `CO-${Date.now().toString(36).toUpperCase()}-${offerCounter}`;
}
function generateReviewId(): string {
  reviewCounter++;
  return `CR-${Date.now().toString(36).toUpperCase()}-${reviewCounter}`;
}

export function createListing(params: {
  userId: string;
  userName: string;
  userAvatar: string;
  category: ListingCategory;
  title: string;
  description: string;
  price: number;
  currency?: 'USD' | 'ZiG';
  location: string;
  tags?: string[];
  isUrgent?: boolean;
  isNegotiable?: boolean;
  daysValid?: number;
}): CommunityListing {
  const now = new Date();
  const expiresAt = new Date(now);
  expiresAt.setDate(expiresAt.getDate() + (params.daysValid ?? 14));

  return {
    listingId: generateListingId(),
    userId: params.userId,
    userName: params.userName,
    userAvatar: params.userAvatar,
    category: params.category,
    title: params.title,
    description: params.description,
    price: params.price,
    currency: params.currency ?? 'USD',
    location: params.location,
    images: [],
    status: 'active',
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    viewCount: 0,
    offerCount: 0,
    tags: params.tags ?? [],
    isUrgent: params.isUrgent ?? false,
    isNegotiable: params.isNegotiable ?? true,
    isVerified: false,
  };
}

export function placeOffer(
  listing: CommunityListing,
  buyerId: string,
  buyerName: string,
  buyerRating: number,
  amount: number,
  message: string
): CommunityOffer {
  listing.offerCount++;
  return {
    offerId: generateOfferId(),
    listingId: listing.listingId,
    buyerId,
    buyerName,
    buyerRating,
    amount,
    message,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
}

export function acceptOffer(
  listing: CommunityListing,
  offer: CommunityOffer
): { listing: CommunityListing; offer: CommunityOffer } {
  listing.status = 'sold';
  offer.status = 'accepted';
  offer.acceptedAt = new Date().toISOString();
  return { listing: { ...listing }, offer: { ...offer } };
}

export function rejectOffer(listing: CommunityListing, offer: CommunityOffer): CommunityOffer {
  offer.status = 'rejected';
  return { ...offer };
}

export function counterOffer(offer: CommunityOffer, counterAmount: number): CommunityOffer {
  offer.status = 'countered';
  offer.counterAmount = counterAmount;
  return { ...offer };
}

export function searchListings(
  listings: CommunityListing[],
  params: {
    category?: ListingCategory;
    query?: string;
    minPrice?: number;
    maxPrice?: number;
    location?: string;
    sortBy?: 'recent' | 'price_asc' | 'price_desc' | 'popular';
    urgentOnly?: boolean;
    verifiedOnly?: boolean;
  }
): CommunityListing[] {
  let filtered = [...listings];

  if (params.category) filtered = filtered.filter((l) => l.category === params.category);
  if (params.query) {
    const q = params.query.toLowerCase();
    filtered = filtered.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.tags.some((t) => t.toLowerCase().includes(q))
    );
  }
  if (params.minPrice !== undefined) filtered = filtered.filter((l) => l.price >= params.minPrice!);
  if (params.maxPrice !== undefined) filtered = filtered.filter((l) => l.price <= params.maxPrice!);
  if (params.location)
    filtered = filtered.filter((l) =>
      l.location.toLowerCase().includes(params.location!.toLowerCase())
    );
  if (params.urgentOnly) filtered = filtered.filter((l) => l.isUrgent);
  if (params.verifiedOnly) filtered = filtered.filter((l) => l.isVerified);

  filtered = filtered.filter((l) => l.status === 'active' && new Date(l.expiresAt) > new Date());

  if (params.sortBy === 'price_asc') filtered.sort((a, b) => a.price - b.price);
  else if (params.sortBy === 'price_desc') filtered.sort((a, b) => b.price - a.price);
  else if (params.sortBy === 'popular') filtered.sort((a, b) => b.viewCount - a.viewCount);
  else filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return filtered;
}

export function calculateTrustScore(user: CommunityUser): number {
  const ratingScore = (user.rating / 5) * 40;
  const dealScore = Math.min(user.completedDeals / 50, 1) * 30;
  const badgeScore = Math.min(user.verifiedBadges.length * 10, 20);
  const tenureScore =
    Math.min((Date.now() - new Date(user.joinedAt).getTime()) / (365 * 24 * 60 * 60 * 1000), 1) *
    10;
  return Math.round(ratingScore + dealScore + badgeScore + tenureScore);
}

export function getRecommendedPrice(
  category: ListingCategory,
  avgPrices: Record<string, number>
): { suggestedPrice: number; range: { low: number; high: number } } {
  const avg = avgPrices[category] ?? 50;
  return {
    suggestedPrice: Math.round(avg * 0.9 * 100) / 100,
    range: { low: Math.round(avg * 0.6), high: Math.round(avg * 1.4) },
  };
}
