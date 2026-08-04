export type ShipmentStatus = 'booking' | 'transit' | 'delivered';

export interface Shipment {
  id: string;
  status: ShipmentStatus;
  item: string;
  from: string;
  to: string;
  estimatedDate: string;
  customer: string;
  orderCostUsd: number;
  weightKg: number;
  quantity: number;
  courier: string;
}

export interface Courier {
  name: string;
  photo: string;
  status: 'active' | 'busy' | 'offline';
  route: string;
  rating: number;
  rides: number;
  etaKm: number;
  currentLat: number;
  currentLng: number;
  phone: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
  isMe: boolean;
}

export interface TrackingTimelineStep {
  status: string;
  timestamp: string;
  location: string;
}

export const PARCEL_SERVICES = [
  {
    id: 'moto',
    label: 'Moto',
    weight: '0–15kg',
    priceUsd: 5.0,
    eta: '10 min',
    icon: 'motorbike',
    color: '#4CAF50',
    bg: '#E8F5E9',
  },
  {
    id: 'sedan',
    label: 'Sedan',
    weight: '15–100kg',
    priceUsd: 12.5,
    eta: '15 min',
    icon: 'car',
    color: '#3B82F6',
    bg: '#E0F2F1',
  },
  {
    id: 'truck_5t',
    label: 'Truck 5T',
    weight: '100–500kg',
    priceUsd: 25.0,
    eta: '20 min',
    icon: 'truck',
    color: '#D97706',
    bg: '#FFFBEB',
  },
  {
    id: 'truck_30t',
    label: 'Heavy 30T',
    weight: '500kg+',
    priceUsd: 250.0,
    eta: '40 min',
    icon: 'truck-outline',
    color: '#212121',
    bg: '#EEEEEE',
  },
];

export const MOCK_SHIPMENTS: Shipment[] = [
  {
    id: 'H314315796',
    status: 'booking',
    item: 'Laptop & Documents',
    from: 'CBD Office Park, Harare',
    to: 'Borrowdale Village, Harare',
    estimatedDate: 'Today',
    customer: 'Tafara N.',
    orderCostUsd: 45.0,
    weightKg: 4,
    quantity: 1,
    courier: 'Tendai Moyo',
  },
  {
    id: 'K37856307',
    status: 'transit',
    item: 'Fragile Parcel',
    from: 'Avondale Centre, Harare',
    to: 'Eastlea, Harare',
    estimatedDate: 'Today',
    customer: 'Rumbidzai M.',
    orderCostUsd: 28.0,
    weightKg: 3,
    quantity: 1,
    courier: 'Tendai Moyo',
  },
  {
    id: 'ORD-1234',
    status: 'transit',
    item: 'Shopping Order',
    from: 'OK Zimbabwe — Main Branch',
    to: '123 Main St, Harare',
    estimatedDate: 'Today',
    customer: 'Tinashe M.',
    orderCostUsd: 58.0,
    weightKg: 2.5,
    quantity: 1,
    courier: 'Tinashe M.',
  },
  {
    id: 'ORD-2001',
    status: 'transit',
    item: 'Food Delivery',
    from: "Nando's Eastgate",
    to: '456 High St, Harare',
    estimatedDate: 'Today',
    customer: 'Sarah T.',
    orderCostUsd: 24.0,
    weightKg: 1.2,
    quantity: 1,
    courier: 'Sarah T.',
  },
  {
    id: 'ORD-789',
    status: 'booking',
    item: 'Errands Order',
    from: 'Pick n Pay Avondale',
    to: '78 Samora Machel Ave',
    estimatedDate: 'Tomorrow',
    customer: 'John M.',
    orderCostUsd: 112.0,
    weightKg: 45,
    quantity: 2,
    courier: 'John M.',
  },
  {
    id: 'ORD-4567',
    status: 'delivered',
    item: 'Business Documents',
    from: 'CBD Office Park',
    to: 'Borrowdale Village',
    estimatedDate: 'Yesterday',
    customer: 'Farai K.',
    orderCostUsd: 12.0,
    weightKg: 0.5,
    quantity: 1,
    courier: 'Farai K.',
  },
  {
    id: 'K37856308',
    status: 'transit',
    item: 'Cargo Box',
    from: 'Msasa Industrial, Harare',
    to: 'Chitungwiza, Harare',
    estimatedDate: 'Tomorrow',
    customer: 'Munashe B.',
    orderCostUsd: 60.0,
    weightKg: 15,
    quantity: 2,
    courier: 'Takudzwa S.',
  },
  {
    id: 'K37856309',
    status: 'transit',
    item: 'Office Furniture',
    from: 'Graniteside, Harare',
    to: 'Mt Pleasant, Harare',
    estimatedDate: 'Tomorrow',
    customer: 'Tariro K.',
    orderCostUsd: 180.0,
    weightKg: 85,
    quantity: 3,
    courier: 'Farai R.',
  },
  {
    id: 'D91245671',
    status: 'delivered',
    item: 'Groceries Bundle',
    from: 'TM Pick n Pay High Glens',
    to: 'Highfield, Harare',
    estimatedDate: 'Yesterday',
    customer: 'Nyasha S.',
    orderCostUsd: 40.0,
    weightKg: 12,
    quantity: 1,
    courier: 'Tendai Moyo',
  },
];

export const MOCK_COURIER: Courier = {
  name: 'Tendai Moyo',
  photo: '',
  status: 'active',
  route: 'CBD Harare → Borrowdale Village',
  rating: 4.9,
  rides: 1340,
  etaKm: 2.3,
  currentLat: -17.8252,
  currentLng: 31.0335,
  phone: '+263 77 123 4567',
};

export const MOCK_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    sender: 'Tafara N.',
    text: 'Hey Tendai, just checking — has my parcel left the CBD yet?',
    timestamp: '10:30 AM',
    isMe: true,
  },
  {
    id: 'm2',
    sender: 'Tendai Moyo',
    text: "Yes, it's on the way now — I've just departed from the CBD.",
    timestamp: '10:32 AM',
    isMe: false,
  },
  {
    id: 'm3',
    sender: 'Tafara N.',
    text: 'Great! When can I expect the delivery?',
    timestamp: '10:33 AM',
    isMe: true,
  },
];

export const MOCK_TIMELINE: TrackingTimelineStep[] = [
  {
    status: 'Order placed',
    timestamp: '03 Aug 2026 · 9:05 AM',
    location: 'CBD Office Park, Harare',
  },
  {
    status: 'Package received',
    timestamp: '03 Aug 2026 · 9:40 AM',
    location: 'CBD Office Park, Harare',
  },
  {
    status: 'In transit',
    timestamp: '03 Aug 2026 · 10:15 AM',
    location: 'Samora Machel Ave, Harare',
  },
  { status: 'Out for delivery', timestamp: '—', location: 'Borrowdale Village, Harare' },
];

export const STATUS_META: Record<ShipmentStatus, { label: string; color: string; bg: string }> = {
  booking: { label: 'Booking', color: '#D97706', bg: '#FFFBEB' },
  transit: { label: 'In Transit', color: '#2E7D32', bg: '#E8F5E9' },
  delivered: { label: 'Delivered', color: '#00695C', bg: '#E0F2F1' },
};

export const QUICK_ACTIONS = [
  { id: 'send', label: 'Send', icon: 'cube-outline', color: '#4CAF50', route: '/ride/parcel' },
  { id: 'track', label: 'Track', icon: 'location', color: '#00695C', route: '' },
  { id: 'quote', label: 'Quote', icon: 'pricetag', color: '#2E7D32', route: '/ride/parcel' },
  { id: 'couriers', label: 'Couriers', icon: 'people', color: '#004D40', route: '' },
];
