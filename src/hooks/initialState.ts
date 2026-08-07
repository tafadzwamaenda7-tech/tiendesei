import { DemoState, Location } from './types';

export const initialDemoState: DemoState = {
  userRole: 'customer',
  isOnline: false,
  isAvailable: false,
  currentUserLocation: {
    latitude: -17.8252,
    longitude: 31.0335,
  },
  
  // Ride Data
  activeRide: null,
  rideHistory: [
    {
      id: 'RIDE-001',
      userId: 'user_demo_001',
      driverId: 'driver_001',
      pickupAddress: '123 Main St',
      dropoffAddress: '456 Oak Ave',
      pickupLocation: { latitude: -17.8252, longitude: 31.0335 },
      dropoffLocation: { latitude: -17.8352, longitude: 31.0435 },
      status: 'completed',
      fare: 12.50,
      distance: 5.2,
      duration: 15,
      paymentMethod: 'wallet',
      rideType: 'economy',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'RIDE-002',
      userId: 'user_demo_001',
      driverId: 'driver_002',
      pickupAddress: '789 Pine Rd',
      dropoffAddress: '101 Elm Blvd',
      pickupLocation: { latitude: -17.8152, longitude: 31.0235 },
      dropoffLocation: { latitude: -17.8452, longitude: 31.0535 },
      status: 'completed',
      fare: 18.75,
      distance: 8.5,
      duration: 25,
      paymentMethod: 'card',
      rideType: 'premium',
      createdAt: new Date(Date.now() - 172800000).toISOString(),
    },
  ],
  
  // Order Data
  activeOrders: [],
  orderHistory: [
    {
      id: 'ORD-001',
      userId: 'user_demo_001',
      restaurantId: 'rest_001',
      items: [
        { id: 'item_001', name: 'Burger Combo', quantity: 2, price: 12.99 },
        { id: 'item_002', name: 'Fries', quantity: 1, price: 4.99 },
      ],
      totalAmount: 30.97,
      deliveryAddress: '202 Maple Dr',
      deliveryLocation: { latitude: -17.8252, longitude: 31.0335 },
      status: 'delivered',
      paymentMethod: 'wallet',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      estimatedDeliveryTime: new Date(Date.now() - 82800000).toISOString(),
    },
  ],
  
  // Task Data
  activeTasks: [],
  completedTasks: [
    {
      id: 'TASK-001',
      title: 'Plumbing Repair',
      description: 'Fix leaking pipe in kitchen',
      category: 'plumbing',
      budget: 45.00,
      location: { latitude: -17.8252, longitude: 31.0335 },
      address: '303 Cedar Ln',
      status: 'completed',
      deadline: new Date().toISOString(),
      postedAt: new Date(Date.now() - 172800000).toISOString(),
      customerId: 'cust_demo_001',
      taskerId: 'tasker_001',
    },
  ],
  
  // Notifications
  notifications: [
    {
      id: 'NOTIF-001',
      type: 'general',
      title: 'Welcome to Tiendesei',
      message: 'Explore our services and enjoy seamless experiences.',
      timestamp: new Date().toISOString(),
      read: false,
    },
  ],
  
  // App State
  theme: 'light',
  language: 'en',
};
