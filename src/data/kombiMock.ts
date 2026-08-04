export type VehicleType = 'kombi' | 'bus';
export type LiveStatus = 'approaching' | 'departed' | 'full';
export type CrowdLevel = 'light' | 'medium' | 'high';
export type SeatStatus = 'available' | 'occupied' | 'selected' | 'suggested';

export interface RouteStop {
  name: string;
  time: string;
  etaMin: number;
}

export interface KombiRoute {
  id: string;
  vehicleType: VehicleType;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  date: string;
  totalSeats: number;
  availableSeats: number;
  priceUsd: number;
  driverName: string;
  vehiclePlate: string;
  rating: number;
  rides: number;
  stops: RouteStop[];
  liveStatus: LiveStatus;
  crowd: CrowdLevel;
  crowdHint: string;
  etaToStopMin: number;
  checkedIn: boolean;
  departureCountdown: string;
}

export interface Seat {
  id: number;
  row: number;
  col: number;
  number: number;
  status: SeatStatus;
  preference?: 'window' | 'aisle' | 'middle';
}

export interface NearbyStop {
  id: string;
  name: string;
  distanceKm: number;
  routes: number;
  crowd: CrowdLevel;
}

export const VEHICLE_META: Record<
  VehicleType,
  { label: string; capacity: string; color: string; bg: string; icon: string }
> = {
  kombi: {
    label: 'Kombi',
    capacity: '15 seats',
    color: '#D97706',
    bg: '#FEF3C7',
    icon: 'bus',
  },
  bus: {
    label: 'Bus',
    capacity: '30+ seats',
    color: '#00695C',
    bg: '#E0F2F1',
    icon: 'bus-articulated-front',
  },
};

export const LIVE_STATUS_META: Record<
  LiveStatus,
  { label: string; color: string; bg: string; icon: string }
> = {
  approaching: { label: 'Approaching', color: '#2E7D32', bg: '#E8F5E9', icon: 'navigate' },
  departed: { label: 'Departed', color: '#D97706', bg: '#FFFBEB', icon: 'time' },
  full: { label: 'Full', color: '#D32F2F', bg: '#FFEBEE', icon: 'close-circle' },
};

export const CROWD_META: Record<
  CrowdLevel,
  { label: string; color: string; bg: string; icon: string }
> = {
  light: { label: 'Almost Empty', color: '#2E7D32', bg: '#E8F5E9', icon: 'checkmark-circle' },
  medium: { label: 'Usually Crowded', color: '#D97706', bg: '#FFFBEB', icon: 'trending-up' },
  high: { label: 'Usually Full', color: '#D32F2F', bg: '#FFEBEE', icon: 'alert-circle' },
};

export const MOCK_ROUTES: KombiRoute[] = [
  {
    id: 'kombi_route_001',
    vehicleType: 'kombi',
    from: 'CBD, Harare',
    to: 'Mbare, Harare',
    departureTime: '07:35 PM',
    arrivalTime: '07:45 PM',
    date: '10 August 2026',
    totalSeats: 15,
    availableSeats: 12,
    priceUsd: 2.0,
    driverName: 'Tinashe M.',
    vehiclePlate: 'ABC 1234',
    rating: 4.9,
    rides: 1840,
    stops: [
      { name: 'Civic Centre', time: '07:35 PM', etaMin: 1 },
      { name: 'Market Square', time: '07:40 PM', etaMin: 3 },
      { name: 'Mbare Bus Terminus', time: '07:45 PM', etaMin: 10 },
    ],
    liveStatus: 'approaching',
    crowd: 'light',
    crowdHint: 'Usually empty at this time',
    etaToStopMin: 3,
    checkedIn: true,
    departureCountdown: 'Departs in 8 min',
  },
  {
    id: 'kombi_route_002',
    vehicleType: 'kombi',
    from: 'CBD, Harare',
    to: 'Mbare, Harare',
    departureTime: '08:45 PM',
    arrivalTime: '08:55 PM',
    date: '10 August 2026',
    totalSeats: 15,
    availableSeats: 3,
    priceUsd: 2.0,
    driverName: 'Sarah T.',
    vehiclePlate: 'DEF 5678',
    rating: 4.7,
    rides: 1120,
    stops: [
      { name: 'Civic Centre', time: '08:45 PM', etaMin: 1 },
      { name: 'Market Square', time: '08:50 PM', etaMin: 3 },
      { name: 'Mbare Bus Terminus', time: '08:55 PM', etaMin: 10 },
    ],
    liveStatus: 'approaching',
    crowd: 'medium',
    crowdHint: 'Usually crowded at this time',
    etaToStopMin: 8,
    checkedIn: true,
    departureCountdown: 'Departs in 1 hr',
  },
  {
    id: 'kombi_route_003',
    vehicleType: 'kombi',
    from: 'CBD, Harare',
    to: 'Mbare, Harare',
    departureTime: '09:15 PM',
    arrivalTime: '09:25 PM',
    date: '10 August 2026',
    totalSeats: 15,
    availableSeats: 0,
    priceUsd: 2.0,
    driverName: 'Brian C.',
    vehiclePlate: 'GHI 9102',
    rating: 4.8,
    rides: 1560,
    stops: [
      { name: 'Civic Centre', time: '09:15 PM', etaMin: 1 },
      { name: 'Market Square', time: '09:20 PM', etaMin: 3 },
      { name: 'Mbare Bus Terminus', time: '09:25 PM', etaMin: 10 },
    ],
    liveStatus: 'full',
    crowd: 'high',
    crowdHint: 'Usually full at this time',
    etaToStopMin: 12,
    checkedIn: true,
    departureCountdown: 'Departs in 1 hr 30 min',
  },
  {
    id: 'bus_route_001',
    vehicleType: 'bus',
    from: 'Harare, Zimbabwe',
    to: 'Bulawayo, Zimbabwe',
    departureTime: '06:00 AM',
    arrivalTime: '12:00 PM',
    date: '10 August 2026',
    totalSeats: 30,
    availableSeats: 25,
    priceUsd: 15.0,
    driverName: 'John M.',
    vehiclePlate: 'GHI 9012',
    rating: 4.9,
    rides: 2980,
    stops: [
      { name: 'Harare', time: '06:00 AM', etaMin: 0 },
      { name: 'Chinhoyi', time: '07:30 AM', etaMin: 60 },
      { name: 'Chegutu', time: '08:15 AM', etaMin: 90 },
      { name: 'Kwekwe', time: '09:40 AM', etaMin: 150 },
      { name: 'Gweru', time: '10:30 AM', etaMin: 180 },
      { name: 'Bulawayo', time: '12:00 PM', etaMin: 240 },
    ],
    liveStatus: 'approaching',
    crowd: 'light',
    crowdHint: 'Usually empty at this time',
    etaToStopMin: 30,
    checkedIn: true,
    departureCountdown: 'Departs in 30 min',
  },
  {
    id: 'bus_route_002',
    vehicleType: 'bus',
    from: 'Harare, Zimbabwe',
    to: 'Bulawayo, Zimbabwe',
    departureTime: '09:00 AM',
    arrivalTime: '03:00 PM',
    date: '10 August 2026',
    totalSeats: 30,
    availableSeats: 10,
    priceUsd: 18.0,
    driverName: 'Grace K.',
    vehiclePlate: 'JKL 3456',
    rating: 4.8,
    rides: 2210,
    stops: [
      { name: 'Harare', time: '09:00 AM', etaMin: 0 },
      { name: 'Chinhoyi', time: '10:30 AM', etaMin: 60 },
      { name: 'Chegutu', time: '11:15 AM', etaMin: 90 },
      { name: 'Kwekwe', time: '12:40 PM', etaMin: 150 },
      { name: 'Gweru', time: '01:30 PM', etaMin: 180 },
      { name: 'Bulawayo', time: '03:00 PM', etaMin: 240 },
    ],
    liveStatus: 'approaching',
    crowd: 'medium',
    crowdHint: 'Usually crowded at this time',
    etaToStopMin: 120,
    checkedIn: true,
    departureCountdown: 'Departs in 2 hrs 30 min',
  },
];

export const NEARBY_STOPS: NearbyStop[] = [
  { id: 'stop_1', name: 'Civic Centre', distanceKm: 0.2, routes: 3, crowd: 'light' },
  { id: 'stop_2', name: 'Market Square', distanceKm: 0.5, routes: 5, crowd: 'medium' },
  { id: 'stop_3', name: 'Fourth Street', distanceKm: 0.8, routes: 7, crowd: 'high' },
];

export const KOMBI_OCCUPIED = [2, 3, 5, 9, 12];
export const BUS_OCCUPIED = [3, 5, 9, 12, 17, 20, 24, 29];

export function buildSeatMap(vehicleType: VehicleType, occupied: number[]): Seat[] {
  const total = vehicleType === 'kombi' ? 15 : 30;
  const cols = vehicleType === 'kombi' ? 3 : 5;
  const rows = Math.ceil(total / cols);
  const seats: Seat[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const number = row * cols + col + 1;
      if (number > total) break;
      const preference =
        col === 0 || col === cols - 1
          ? 'window'
          : col === Math.floor(cols / 2)
            ? 'middle'
            : 'aisle';
      seats.push({
        id: number,
        row,
        col,
        number,
        status: occupied.includes(number) ? 'occupied' : 'available',
        preference,
      });
    }
  }
  return seats;
}

export function occupiedSeatsFor(route: KombiRoute): number[] {
  const total = route.totalSeats;
  const count = total - route.availableSeats;
  if (count <= 0) return [];
  const occupied: number[] = [];
  let step = Math.max(2, Math.round(total / count));
  let seat = 1;
  while (occupied.length < count) {
    occupied.push(seat);
    seat += step;
    if (seat > total) seat = (seat % total) + 1;
  }
  return [...new Set(occupied)].sort((a, b) => a - b).slice(0, count);
}

export function suggestSeat(
  seats: Seat[],
  preference: 'window' | 'aisle' | 'middle',
  selected: number[]
): Seat | null {
  const available = seats.filter((s) => s.status === 'available' && !selected.includes(s.number));
  return available.find((s) => s.preference === preference) ?? available[0] ?? null;
}
