export interface Location {
  latitude: number;
  longitude: number;
}

export type UserRole = 'customer' | 'driver' | 'tasker' | 'merchant' | 'admin';

export type RideStatus = 'searching' | 'pending' | 'accepted' | 'arriving' | 'in_progress' | 'completed' | 'cancelled';
export type OrderStatus = 'pending' | 'preparing' | 'ready_for_pickup' | 'on_the_way' | 'delivered' | 'cancelled';
export type TaskStatus = 'available' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';

export interface RideBooking {
  id: string;
  userId: string;
  driverId: string | null;
  pickupAddress: string;
  dropoffAddress: string;
  pickupLocation: Location;
  dropoffLocation: Location;
  status: RideStatus;
  fare: number;
  distance: number;
  duration: number; // minutes
  paymentMethod: string;
  rideType: 'economy' | 'premium' | 'kombi';
  createdAt: string;
  notes?: string;
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  restaurantId?: string;
}

export interface Order {
  id: string;
  userId: string;
  restaurantId?: string;
  items: OrderItem[];
  totalAmount: number;
  deliveryAddress: string;
  deliveryLocation: Location;
  status: OrderStatus;
  paymentMethod: string;
  createdAt: string;
  estimatedDeliveryTime?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  budget: number;
  location: Location;
  address: string;
  status: TaskStatus;
  deadline: string;
  postedAt: string;
  customerId: string;
  taskerId?: string;
  requiredSkills?: string[];
}

export interface Notification {
  id: string;
  type: 'ride_request' | 'task_assignment' | 'order_update' | 'general' | 'payment';
  title: string;
  message: string;
  data?: any;
  timestamp: string;
  read: boolean;
}

export interface DemoState {
  userRole: UserRole;
  isOnline: boolean;
  isAvailable: boolean;
  currentUserLocation: Location;
  
  // Ride Data
  activeRide: RideBooking | null;
  rideHistory: RideBooking[];
  
  // Order Data
  activeOrders: Order[];
  orderHistory: Order[];
  
  // Task Data
  activeTasks: Task[];
  completedTasks: Task[];
  
  // Notifications
  notifications: Notification[];
  
  // App State
  theme: 'light' | 'dark';
  language: 'en' | 'sn' | 'nd';
}

export interface DemoStoreActions {
  createRideBooking: (booking: Omit<RideBooking, 'id' | 'status' | 'createdAt'>) => RideBooking;
  updateRideStatus: (id: string, status: RideStatus) => void;
  createOrder: (order: Omit<Order, 'id' | 'status' | 'createdAt'>) => Order;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  acceptTask: (task: Task) => void;
  completeTask: (taskId: string) => void;
  toggleOnlineStatus: () => void;
  toggleAvailableStatus: () => void;
  addNotification: (notification: Notification) => void;
  markNotificationRead: (id: string) => void;
  resetDemoData: () => void;
}
