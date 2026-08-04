export interface SearchResult {
  id: string;
  mode: 'shop' | 'eat' | 'ride' | 'errands' | 'life_vault';
  title: string;
  subtitle: string;
  price?: { usd: number; zig: number };
  rating?: number;
  reviews?: number;
  vendor?: string;
  image?: string;
  source?: 'formal' | 'p2p';
  badge?: string;
  eta?: string;
  distance?: string;
  relevanceScore: number;
  route: string;
}

export interface SearchSuggestion {
  text: string;
  mode: 'shop' | 'eat' | 'ride' | 'errands' | 'life_vault' | 'orders' | 'professionals' | 'all';
  icon: string;
}

export interface ZeroClickAction {
  keyword: string;
  actionType: string;
  description: string;
  payload: Record<string, string>;
  color: string;
  icon: string;
}

export interface RecentSearch {
  id: string;
  query: string;
  timestamp: string;
  mode?: string;
}

export const RECENT_SEARCHES: RecentSearch[] = [
  { id: 'r1', query: 'iPhone 15 Pro', timestamp: '2h ago', mode: 'shop' },
  { id: 'r2', query: 'Chicken Inn', timestamp: '5h ago', mode: 'eat' },
  { id: 'r3', query: 'Ride to airport', timestamp: 'Yesterday', mode: 'ride' },
  { id: 'r4', query: 'House cleaning', timestamp: 'Yesterday', mode: 'errands' },
  { id: 'r5', query: 'ZESA bill', timestamp: '2 days ago', mode: 'life_vault' },
];

export const TRENDING_SEARCHES: SearchSuggestion[] = [
  { text: 'Electronics Sale', mode: 'shop', icon: 'flash' },
  { text: 'Pizza delivery', mode: 'eat', icon: 'restaurant' },
  { text: 'Airport rides', mode: 'ride', icon: 'car' },
  { text: 'Grocery delivery', mode: 'shop', icon: 'bag-handle' },
  { text: 'Plumber near me', mode: 'errands', icon: 'clipboard-list' },
  { text: 'OK Zimbabwe deals', mode: 'shop', icon: 'pricetag' },
];

export const AUTO_SUGGESTIONS: Record<string, SearchSuggestion[]> = {
  iph: [
    { text: 'iPhone 15 Pro', mode: 'shop', icon: 'phone-portrait' },
    { text: 'iPhone 15 Case', mode: 'shop', icon: 'phone-portrait-outline' },
    { text: 'iPhone Charger', mode: 'shop', icon: 'flash' },
    { text: 'iPhone 14 Pro', mode: 'shop', icon: 'phone-portrait' },
  ],
  chic: [
    { text: 'Chicken Inn', mode: 'eat', icon: 'restaurant' },
    { text: 'Chicken Licken', mode: 'eat', icon: 'restaurant' },
    { text: 'Chicken Wings', mode: 'eat', icon: 'restaurant' },
  ],
  ride: [
    { text: 'Ride to CBD', mode: 'ride', icon: 'car' },
    { text: 'Ride to Airport', mode: 'ride', icon: 'airplane' },
    { text: 'Ride history', mode: 'ride', icon: 'time' },
  ],
  clean: [
    { text: 'House Cleaning', mode: 'errands', icon: 'clipboard-list' },
    { text: 'Office Cleaning', mode: 'errands', icon: 'clipboard-list' },
    { text: 'Car Wash', mode: 'errands', icon: 'clipboard-list' },
  ],
  zesa: [
    { text: 'ZESA Bill Payment', mode: 'life_vault', icon: 'flash' },
    { text: 'ZESA Token', mode: 'life_vault', icon: 'key' },
  ],
  sof: [
    { text: 'Sofa Set', mode: 'shop', icon: 'bed' },
    { text: 'Software License', mode: 'shop', icon: 'laptop' },
  ],
  groc: [
    { text: 'Grocery Delivery', mode: 'shop', icon: 'bag-handle' },
    { text: 'OK Zimbabwe Groceries', mode: 'shop', icon: 'bag-handle' },
  ],
};

export const MOCK_SEARCH_RESULTS: SearchResult[] = [
  {
    id: 'PROD-001',
    mode: 'shop',
    title: 'iPhone 15 Pro',
    subtitle: 'OK Zimbabwe • 256GB',
    price: { usd: 899, zig: 32000 },
    rating: 4.8,
    reviews: 245,
    vendor: 'OK Zimbabwe',
    source: 'formal',
    badge: 'Best Seller',
    relevanceScore: 0.98,
    route: '/shop/product/PROD-001',
  },
  {
    id: 'PROD-002',
    mode: 'shop',
    title: 'iPhone 15 Case',
    subtitle: 'P2P Seller John • Silicone',
    price: { usd: 15, zig: 540 },
    rating: 4.5,
    reviews: 120,
    vendor: 'P2P Seller John',
    source: 'p2p',
    relevanceScore: 0.85,
    route: '/shop/product/PROD-002',
  },
  {
    id: 'PROD-003',
    mode: 'shop',
    title: 'iPhone Charger 20W',
    subtitle: 'Electro Shop • Fast Charge',
    price: { usd: 20, zig: 720 },
    rating: 4.2,
    reviews: 80,
    vendor: 'Electro Shop',
    source: 'formal',
    badge: 'Sale',
    relevanceScore: 0.82,
    route: '/shop/product/PROD-003',
  },
  {
    id: 'EAT-001',
    mode: 'eat',
    title: 'Chicken Inn — 2 Piece Meal',
    subtitle: 'Chicken Inn Harare • 25 min',
    price: { usd: 8.5, zig: 306 },
    rating: 4.6,
    reviews: 342,
    vendor: 'Chicken Inn',
    badge: 'Popular',
    eta: '25 min',
    distance: '1.2 km',
    relevanceScore: 0.95,
    route: '/eat/restaurant/EAT-001',
  },
  {
    id: 'EAT-002',
    mode: 'eat',
    title: 'Artisanal Pizza — Margherita',
    subtitle: 'Pizza Co. • 30 min',
    price: { usd: 12, zig: 432 },
    rating: 4.8,
    reviews: 189,
    vendor: 'Pizza Co.',
    eta: '30 min',
    distance: '2.1 km',
    relevanceScore: 0.9,
    route: '/eat/restaurant/EAT-002',
  },
  {
    id: 'RIDE-001',
    mode: 'ride',
    title: 'Ride to Robert Mugabe Airport',
    subtitle: 'Sedan • 5 min away',
    price: { usd: 12.5, zig: 450 },
    rating: 4.7,
    vendor: 'Available Drivers',
    eta: '5 min',
    distance: '0.8 km',
    relevanceScore: 0.92,
    route: '/ride',
  },
  {
    id: 'ERR-001',
    mode: 'errands',
    title: 'House Cleaning',
    subtitle: 'Professional • From $15',
    price: { usd: 15, zig: 540 },
    rating: 4.9,
    reviews: 67,
    vendor: 'Top Taskers',
    relevanceScore: 0.88,
    route: '/errands/service-form?serviceId=cleaning',
  },
  {
    id: 'ERR-002',
    mode: 'errands',
    title: 'Plumber — Emergency',
    subtitle: 'Available Now • From $20',
    price: { usd: 20, zig: 720 },
    rating: 4.4,
    reviews: 45,
    vendor: 'Tasker Network',
    relevanceScore: 0.8,
    route: '/errands/service-form?serviceId=plumbing',
  },
  {
    id: 'LV-001',
    mode: 'life_vault',
    title: 'ZESA Bill — $20',
    subtitle: 'Account #123456789 • Due Jul 25',
    price: { usd: 20, zig: 720 },
    vendor: 'ZESA',
    badge: 'Pending',
    relevanceScore: 0.95,
    route: '/life-vault',
  },
  {
    id: 'PROD-004',
    mode: 'shop',
    title: 'Samsung Galaxy S24',
    subtitle: 'Game Store • 128GB',
    price: { usd: 749, zig: 26964 },
    rating: 4.7,
    reviews: 198,
    vendor: 'Game Store',
    source: 'formal',
    relevanceScore: 0.78,
    route: '/shop/product/PROD-004',
  },
  {
    id: 'PROD-005',
    mode: 'shop',
    title: 'Nike Air Max 270',
    subtitle: 'SportZone • Size 10',
    price: { usd: 130, zig: 4680 },
    rating: 4.5,
    reviews: 89,
    vendor: 'SportZone',
    source: 'formal',
    badge: 'New',
    relevanceScore: 0.75,
    route: '/shop/product/PROD-005',
  },
  {
    id: 'PROD-006',
    mode: 'shop',
    title: 'Modern L-Shaped Sofa',
    subtitle: 'Furniture World • Brown',
    price: { usd: 450, zig: 16200 },
    rating: 4.6,
    reviews: 34,
    vendor: 'Furniture World',
    source: 'formal',
    relevanceScore: 0.72,
    route: '/shop/product/PROD-006',
  },
];

export const SEARCH_MODE_FILTERS = [
  { key: 'all', label: 'All', icon: 'apps' },
  { key: 'shop', label: 'Shop', icon: 'bag-handle' },
  { key: 'eat', label: 'Eat', icon: 'restaurant' },
  { key: 'ride', label: 'Ride', icon: 'car' },
  { key: 'errands', label: 'Errands', icon: 'clipboard-list' },
  { key: 'orders', label: 'Orders', icon: 'receipt' },
  { key: 'life_vault', label: 'Vault', icon: 'lock-closed' },
  { key: 'professionals', label: 'Pro', icon: 'briefcase' },
] as const;

export type SearchModeFilter = (typeof SEARCH_MODE_FILTERS)[number]['key'];

export const SORT_OPTIONS = [
  'Relevance',
  'Price: Low to High',
  'Price: High to Low',
  'Rating',
  'Distance',
] as const;

export const ZERO_CLICK_ACTIONS: ZeroClickAction[] = [
  {
    keyword: 'book a ride home',
    actionType: 'ride_book',
    description: 'Book a ride to your home address',
    payload: { dropoff: 'home' },
    color: '#00695C',
    icon: 'car',
  },
  {
    keyword: 'pay zesa bill',
    actionType: 'bill_pay',
    description: 'Pay your ZESA bill now',
    payload: { biller: 'ZESA' },
    color: '#2E7D32',
    icon: 'flash',
  },
  {
    keyword: 'find a plumber',
    actionType: 'errand_post',
    description: 'Find plumbers near you',
    payload: { category: 'Plumbing' },
    color: '#00897B',
    icon: 'hammer',
  },
  {
    keyword: 'order chicken inn',
    actionType: 'eat_order',
    description: 'Order from Chicken Inn',
    payload: { restaurant: 'Chicken Inn' },
    color: '#4CAF50',
    icon: 'restaurant',
  },
  {
    keyword: 'send $20 to tinashe',
    actionType: 'wallet_send',
    description: 'Send $20 to Tinashe',
    payload: { amount: '20', recipient: 'Tinashe' },
    color: '#004D40',
    icon: 'send',
  },
  {
    keyword: 'order groceries',
    actionType: 'shop_order',
    description: 'Shop for groceries',
    payload: { category: 'Groceries' },
    color: '#2E7D32',
    icon: 'basket',
  },
];

export const RELATED_SEARCHES: Record<string, string[]> = {
  iphone: ['iPhone 15 Pro Max', 'iPhone 15 Case', 'iPhone Charger', 'Samsung S24'],
  chicken: ['Chicken Inn menu', 'Chicken Inn delivery', 'Chicken Inn Harare', "Nando's"],
  plumber: ['Electrician near me', 'Handyman near me', 'Cleaner near me', 'Painter near me'],
  pizza: ['Pizza Inn', 'Pizzinni', 'Pizza delivery', 'Italian food'],
  ride: ['Book a ride', 'Ride to CBD', 'Ride to Airport', 'Ride history'],
  cleaning: ['House cleaning price', 'Office cleaning', 'Carpet cleaning', 'Deep cleaning'],
};

export const PEOPLE_ALSO_SEARCH = [
  { text: 'iPhone 15 Pro Max', mode: 'shop' as const, icon: 'phone-portrait' },
  { text: 'Electrician near me', mode: 'errands' as const, icon: 'flash' },
  { text: 'Pizza delivery', mode: 'eat' as const, icon: 'restaurant' },
  { text: 'Ride to Airport', mode: 'ride' as const, icon: 'airplane' },
];
