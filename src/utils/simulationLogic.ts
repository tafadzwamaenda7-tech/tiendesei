import { RideBooking, Order, Task, Location } from './types';

// Mock data generators for simulation engine
const mockAddresses = [
  '123 Main St', '456 Oak Ave', '789 Pine Rd', '101 Elm Blvd', 
  '202 Maple Dr', '303 Cedar Ln', '404 Birch Way', '505 Walnut Ct'
];

const mockRestaurants = ['Burger King', 'KFC', 'Pizza Hut', 'Nandos', 'Chicken Inn'];

export const simulateRideRequest = (currentLocation?: Location): RideBooking => {
  const pickupIdx = Math.floor(Math.random() * mockAddresses.length);
  let dropoffIdx = Math.floor(Math.random() * mockAddresses.length);
  while (dropoffIdx === pickupIdx) {
    dropoffIdx = Math.floor(Math.random() * mockAddresses.length);
  }

  return {
    id: `RIDE-${Date.now()}`,
    userId: 'user_demo_001',
    driverId: null,
    pickupAddress: mockAddresses[pickupIdx],
    dropoffAddress: mockAddresses[dropoffIdx],
    pickupLocation: currentLocation || { latitude: -17.8252, longitude: 31.0335 },
    dropoffLocation: { 
      latitude: -17.8252 + (Math.random() - 0.5) * 0.1, 
      longitude: 31.0335 + (Math.random() - 0.5) * 0.1 
    },
    status: 'pending',
    fare: parseFloat((5 + Math.random() * 15).toFixed(2)),
    distance: parseFloat((2 + Math.random() * 10).toFixed(1)),
    duration: Math.floor(10 + Math.random() * 30),
    paymentMethod: 'wallet',
    rideType: ['economy', 'premium', 'kombi'][Math.floor(Math.random() * 3)] as any,
    createdAt: new Date().toISOString(),
    notes: 'Please call on arrival',
  };
};

export const simulateOrderUpdate = (activeOrders: Order[]): { orderId: string; newStatus: Order['status'] } | null => {
  if (activeOrders.length === 0) return null;

  const randomOrder = activeOrders[Math.floor(Math.random() * activeOrders.length)];
  const statusFlow: Order['status'][] = ['pending', 'preparing', 'ready_for_pickup', 'on_the_way', 'delivered'];
  const currentIndex = statusFlow.indexOf(randomOrder.status);
  
  if (currentIndex >= 0 && currentIndex < statusFlow.length - 1) {
    return {
      orderId: randomOrder.id,
      newStatus: statusFlow[currentIndex + 1],
    };
  }
  return null;
};

export const simulateTaskAssignment = (): Task => {
  const taskTypes = ['Plumbing', 'Electrical', 'Cleaning', 'Gardening', 'Moving', 'Assembly'];
  const type = taskTypes[Math.floor(Math.random() * taskTypes.length)];
  
  return {
    id: `TASK-${Date.now()}`,
    title: `${type} Service Needed`,
    description: `Urgent ${type.toLowerCase()} work required at customer location.`,
    category: type.toLowerCase() as any,
    budget: parseFloat((20 + Math.random() * 80).toFixed(2)),
    location: {
      latitude: -17.8252 + (Math.random() - 0.5) * 0.1,
      longitude: 31.0335 + (Math.random() - 0.5) * 0.1,
    },
    address: mockAddresses[Math.floor(Math.random() * mockAddresses.length)],
    status: 'available',
    deadline: new Date(Date.now() + Math.random() * 86400000).toISOString(),
    postedAt: new Date().toISOString(),
    customerId: 'cust_demo_001',
    requiredSkills: [type],
  };
};

export const generateDynamicCoordinates = (
  startLat: number, 
  startLng: number, 
  endLat: number, 
  endLng: number, 
  progress: number
) => {
  return {
    latitude: startLat + (endLat - startLat) * progress,
    longitude: startLng + (endLng - startLng) * progress,
  };
};

export const calculateETA = (distanceKm: number, speedKmh: number = 40): number => {
  return Math.ceil((distanceKm / speedKmh) * 60);
};

export const calculateFare = (distanceKm: number, rideType: string): number => {
  const baseRates: Record<string, number> = {
    economy: 1.5,
    premium: 2.5,
    kombi: 0.8,
  };
  const rate = baseRates[rideType] || 1.5;
  return parseFloat((2 + distanceKm * rate).toFixed(2));
};
