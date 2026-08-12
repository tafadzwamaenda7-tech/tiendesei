// src/store/demoStore.tsx
import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { initialMockData } from '../data/mockData';
import {
  RideBooking,
  Order,
  Product,
  Memory,
  Restaurant,
  MenuItem,
  Task,
  Tasker,
  CreatorVideo,
  AdminAlert,
  LifeVaultItem,
  CommunityPost,
  ChatThread,
  Notification,
  Driver,
  WalletTransaction,
  KombiRoute,
  B2BOrder,
  IntelligenceReport,
  MasterOrderChain,
  ParcelDeliveryOption,
  ErrandService,
} from '../types';

// --- Action Types ---
type ActionType =
  // Ride Actions
  | { type: 'ADD_RIDE_BOOKING'; payload: RideBooking }
  | { type: 'UPDATE_RIDE_STATUS'; payload: { id: string; status: string } }
  | { type: 'DELETE_RIDE_BOOKING'; payload: string }

  // Order Actions (Eat/Shop)
  | { type: 'ADD_ORDER'; payload: Order }
  | { type: 'UPDATE_ORDER_STATUS'; payload: { id: string; status: string } }
  | { type: 'DELETE_ORDER'; payload: string }

  // Product Actions (Shop)
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'UPDATE_PRODUCT'; payload: Product }
  | { type: 'DELETE_PRODUCT'; payload: string }

  // Restaurant Actions (Eat)
  | { type: 'ADD_RESTAURANT'; payload: Restaurant }
  | { type: 'UPDATE_RESTAURANT'; payload: Restaurant }
  | { type: 'DELETE_RESTAURANT'; payload: string }

  // Menu Item Actions (Eat)
  | { type: 'ADD_MENU_ITEM'; payload: MenuItem }
  | { type: 'UPDATE_MENU_ITEM'; payload: MenuItem }
  | { type: 'DELETE_MENU_ITEM'; payload: string }

  // Task Actions (Errands)
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK_STATUS'; payload: { id: string; status: string } }
  | { type: 'DELETE_TASK'; payload: string }

  // Tasker Actions (Errands)
  | { type: 'ADD_TASKER'; payload: Tasker }
  | { type: 'UPDATE_TASKER'; payload: Tasker }
  | { type: 'DELETE_TASKER'; payload: string }

  // Transaction Actions (Wallet/Analytics)
  | { type: 'ADD_TRANSACTION'; payload: WalletTransaction }
  | { type: 'DELETE_TRANSACTION'; payload: string }

  // Memory Actions (Memories)
  | { type: 'ADD_MEMORY'; payload: Memory }
  | { type: 'UPDATE_MEMORY'; payload: Memory }
  | { type: 'DELETE_MEMORY'; payload: string }

  // Creator Actions (Creator Hub)
  | { type: 'ADD_CREATOR_VIDEO'; payload: CreatorVideo }
  | { type: 'UPDATE_CREATOR_VIDEO'; payload: CreatorVideo }
  | { type: 'DELETE_CREATOR_VIDEO'; payload: string }

  // Admin Actions
  | { type: 'ADD_ADMIN_ALERT'; payload: AdminAlert }
  | { type: 'RESOLVE_ADMIN_ALERT'; payload: string }

  // B2B Actions
  | { type: 'ADD_B2B_ORDER'; payload: B2BOrder }
  | { type: 'UPDATE_B2B_ORDER_STATUS'; payload: { id: string; status: string } }

  // Intelligence Actions
  | { type: 'ADD_INTELLIGENCE_REPORT'; payload: IntelligenceReport }

  // Master Order Actions (Orchestrate)
  | { type: 'ADD_MASTER_ORDER_CHAIN'; payload: MasterOrderChain }
  | {
      type: 'UPDATE_MASTER_ORDER_STEP';
      payload: { chainId: string; stepId: string; status: string };
    }

  // Community Actions
  | { type: 'ADD_COMMUNITY_POST'; payload: CommunityPost }
  | { type: 'LIKE_COMMUNITY_POST'; payload: string }
  | { type: 'DELETE_COMMUNITY_POST'; payload: string }

  // Chat Actions
  | { type: 'ADD_CHAT_MESSAGE'; payload: { threadId: string; message: any } }

  // Notification Actions
  | { type: 'ADD_NOTIFICATION'; payload: Notification }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string }

  // Life Vault Actions
  | { type: 'ADD_LIFE_VAULT_ITEM'; payload: LifeVaultItem }
  | { type: 'UPDATE_LIFE_VAULT_ITEM'; payload: LifeVaultItem }

  // Driver Actions
  | { type: 'ADD_DRIVER'; payload: Driver }
  | { type: 'UPDATE_DRIVER_STATUS'; payload: { id: string; available: boolean } }

  // Kombi Route Actions
  | { type: 'ADD_KOMBI_ROUTE'; payload: KombiRoute }
  | { type: 'UPDATE_KOMBI_ROUTE'; payload: KombiRoute }

  // Parcel Delivery Actions
  | { type: 'ADD_PARCEL_DELIVERY'; payload: ParcelDeliveryOption }

  // Errand Service Actions
  | { type: 'ADD_ERRAND_SERVICE'; payload: ErrandService }

  // Reset
  | { type: 'RESET_DEMO' };

// --- Reducer ---
function demoReducer(state: any, action: ActionType) {
  switch (action.type) {
    // Ride Bookings
    case 'ADD_RIDE_BOOKING':
      return { ...state, rideBookings: [action.payload, ...state.rideBookings] };

    case 'UPDATE_RIDE_STATUS':
      return {
        ...state,
        rideBookings: state.rideBookings.map((r: any) =>
          r.id === action.payload.id ? { ...r, status: action.payload.status } : r
        ),
      };

    case 'DELETE_RIDE_BOOKING':
      return {
        ...state,
        rideBookings: state.rideBookings.filter((r: any) => r.id !== action.payload),
      };

    // Orders
    case 'ADD_ORDER':
      return { ...state, orders: [action.payload, ...state.orders] };

    case 'UPDATE_ORDER_STATUS':
      return {
        ...state,
        orders: state.orders.map((o: Order) =>
          o.id === action.payload.id ? { ...o, status: action.payload.status } : o
        ),
      };

    case 'DELETE_ORDER':
      return { ...state, orders: state.orders.filter((o: Order) => o.id !== action.payload) };

    // Products
    case 'ADD_PRODUCT':
      return { ...state, products: [action.payload, ...state.products] };

    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map((p: any) => (p.id === action.payload.id ? action.payload : p)),
      };

    case 'DELETE_PRODUCT':
      return { ...state, products: state.products.filter((p: any) => p.id !== action.payload) };

    // Restaurants
    case 'ADD_RESTAURANT':
      return { ...state, restaurants: [action.payload, ...state.restaurants] };

    case 'UPDATE_RESTAURANT':
      return {
        ...state,
        restaurants: state.restaurants.map((r: Restaurant) =>
          r.id === action.payload.id ? action.payload : r
        ),
      };

    case 'DELETE_RESTAURANT':
      return {
        ...state,
        restaurants: state.restaurants.filter((r: Restaurant) => r.id !== action.payload),
      };

    // Menu Items
    case 'ADD_MENU_ITEM':
      return { ...state, menuItems: [action.payload, ...state.menuItems] };

    case 'UPDATE_MENU_ITEM':
      return {
        ...state,
        menuItems: state.menuItems.map((m: MenuItem) =>
          m.id === action.payload.id ? action.payload : m
        ),
      };

    case 'DELETE_MENU_ITEM':
      return {
        ...state,
        menuItems: state.menuItems.filter((m: MenuItem) => m.id !== action.payload),
      };

    // Tasks
    case 'ADD_TASK':
      return { ...state, tasks: [action.payload, ...state.tasks] };

    case 'UPDATE_TASK_STATUS':
      return {
        ...state,
        tasks: state.tasks.map((t: Task) =>
          t.id === action.payload.id ? { ...t, status: action.payload.status as any } : t
        ),
      };

    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter((t: Task) => t.id !== action.payload) };

    // Taskers
    case 'ADD_TASKER':
      return { ...state, taskers: [action.payload, ...state.taskers] };

    case 'UPDATE_TASKER':
      return {
        ...state,
        taskers: state.taskers.map((t: Tasker) =>
          t.id === action.payload.id ? action.payload : t
        ),
      };

    case 'DELETE_TASKER':
      return { ...state, taskers: state.taskers.filter((t: Tasker) => t.id !== action.payload) };

    // Transactions
    case 'ADD_TRANSACTION':
      return { ...state, transactions: [action.payload, ...state.transactions] };

    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter((t: any) => t.id !== action.payload),
      };

    // Memories
    case 'ADD_MEMORY':
      return { ...state, memories: [action.payload, ...state.memories] };

    case 'UPDATE_MEMORY':
      return {
        ...state,
        memories: state.memories.map((m: Memory) =>
          m.id === action.payload.id ? action.payload : m
        ),
      };

    case 'DELETE_MEMORY':
      return { ...state, memories: state.memories.filter((m: Memory) => m.id !== action.payload) };

    // Creator Videos
    case 'ADD_CREATOR_VIDEO':
      return { ...state, creatorVideos: [action.payload, ...state.creatorVideos] };

    case 'UPDATE_CREATOR_VIDEO':
      return {
        ...state,
        creatorVideos: state.creatorVideos.map((v: CreatorVideo) =>
          v.id === action.payload.id ? action.payload : v
        ),
      };

    case 'DELETE_CREATOR_VIDEO':
      return {
        ...state,
        creatorVideos: state.creatorVideos.filter((v: CreatorVideo) => v.id !== action.payload),
      };

    // Admin Alerts
    case 'ADD_ADMIN_ALERT':
      return { ...state, adminAlerts: [action.payload, ...state.adminAlerts] };

    case 'RESOLVE_ADMIN_ALERT':
      return {
        ...state,
        adminAlerts: state.adminAlerts.map((a: AdminAlert) =>
          a.id === action.payload ? { ...a, status: 'resolved' as const } : a
        ),
      };

    // B2B Orders
    case 'ADD_B2B_ORDER':
      return { ...state, b2bOrders: [action.payload, ...state.b2bOrders] };

    case 'UPDATE_B2B_ORDER_STATUS':
      return {
        ...state,
        b2bOrders: state.b2bOrders.map((o: B2BOrder) =>
          o.id === action.payload.id ? { ...o, status: action.payload.status } : o
        ),
      };

    // Intelligence Reports
    case 'ADD_INTELLIGENCE_REPORT':
      return { ...state, intelligenceReports: [action.payload, ...state.intelligenceReports] };

    // Master Order Chains
    case 'ADD_MASTER_ORDER_CHAIN':
      return { ...state, masterOrderChains: [action.payload, ...state.masterOrderChains] };

    case 'UPDATE_MASTER_ORDER_STEP':
      return {
        ...state,
        masterOrderChains: state.masterOrderChains.map((chain: MasterOrderChain) => {
          if (chain.id !== action.payload.chainId) return chain;
          return {
            ...chain,
            steps: chain.steps.map((step: any) =>
              step.id === action.payload.stepId ? { ...step, status: action.payload.status } : step
            ),
          };
        }),
      };

    // Community Posts
    case 'ADD_COMMUNITY_POST':
      return { ...state, communityPosts: [action.payload, ...state.communityPosts] };

    case 'LIKE_COMMUNITY_POST':
      return {
        ...state,
        communityPosts: state.communityPosts.map((p: CommunityPost) =>
          p.id === action.payload ? { ...p, likes: p.likes + 1 } : p
        ),
      };

    case 'DELETE_COMMUNITY_POST':
      return {
        ...state,
        communityPosts: state.communityPosts.filter((p: CommunityPost) => p.id !== action.payload),
      };

    // Chat Messages
    case 'ADD_CHAT_MESSAGE':
      return {
        ...state,
        chatThreads: state.chatThreads.map((t: ChatThread) =>
          t.id === action.payload.threadId
            ? {
                ...t,
                messages: [...t.messages, action.payload.message],
                lastMessage: action.payload.message,
              }
            : t
        ),
      };

    // Notifications
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [action.payload, ...state.notifications] };

    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map((n: Notification) =>
          n.id === action.payload ? { ...n, read: true } : n
        ),
      };

    // Life Vault Items
    case 'ADD_LIFE_VAULT_ITEM':
      return { ...state, lifeVaultItems: [action.payload, ...state.lifeVaultItems] };

    case 'UPDATE_LIFE_VAULT_ITEM':
      return {
        ...state,
        lifeVaultItems: state.lifeVaultItems.map((item: LifeVaultItem) =>
          item.id === action.payload.id ? action.payload : item
        ),
      };

    // Drivers
    case 'ADD_DRIVER':
      return { ...state, drivers: [action.payload, ...state.drivers] };

    case 'UPDATE_DRIVER_STATUS':
      return {
        ...state,
        drivers: state.drivers.map((d: Driver) =>
          d.id === action.payload.id ? { ...d, available: action.payload.available } : d
        ),
      };

    // Kombi Routes
    case 'ADD_KOMBI_ROUTE':
      return { ...state, kombiRoutes: [action.payload, ...state.kombiRoutes] };

    case 'UPDATE_KOMBI_ROUTE':
      return {
        ...state,
        kombiRoutes: state.kombiRoutes.map((r: KombiRoute) =>
          r.id === action.payload.id ? action.payload : r
        ),
      };

    // Parcel Deliveries
    case 'ADD_PARCEL_DELIVERY':
      return { ...state, parcelDeliveries: [action.payload, ...state.parcelDeliveries] };

    // Errand Services
    case 'ADD_ERRAND_SERVICE':
      return { ...state, errandServices: [action.payload, ...state.errandServices] };

    // Reset
    case 'RESET_DEMO':
      return initialMockData;

    default:
      return state;
  }
}

// --- Context ---
interface DemoContextType {
  state: any;
  dispatch: React.Dispatch<ActionType>;

  // Helper actions with simulated network delay
  simulateDelay: (ms?: number) => Promise<void>;

  // CRUD Operations for each entity type
  // Rides
  createRideBooking: (ride: Omit<RideBooking, 'id'>) => Promise<RideBooking>;
  updateRideStatus: (id: string, status: string) => Promise<void>;
  deleteRideBooking: (id: string) => Promise<void>;

  // Orders
  createOrder: (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Order>;
  updateOrderStatus: (id: string, status: string) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;

  // Products
  createProduct: (product: Omit<Product, 'id'>) => Promise<Product>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;

  // Restaurants
  createRestaurant: (restaurant: Omit<Restaurant, 'id'>) => Promise<Restaurant>;
  updateRestaurant: (restaurant: Restaurant) => Promise<void>;
  deleteRestaurant: (id: string) => Promise<void>;

  // Menu Items
  createMenuItem: (item: Omit<MenuItem, 'id'>) => Promise<MenuItem>;
  updateMenuItem: (item: MenuItem) => Promise<void>;
  deleteMenuItem: (id: string) => Promise<void>;

  // Tasks
  createTask: (task: Omit<Task, 'id'>) => Promise<Task>;
  updateTaskStatus: (id: string, status: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;

  // Taskers
  createTasker: (tasker: Omit<Tasker, 'id'>) => Promise<Tasker>;
  updateTasker: (tasker: Tasker) => Promise<void>;
  deleteTasker: (id: string) => Promise<void>;

  // Transactions
  createTransaction: (transaction: Omit<WalletTransaction, 'id'>) => Promise<WalletTransaction>;
  deleteTransaction: (id: string) => Promise<void>;

  // Memories
  createMemory: (memory: Omit<Memory, 'id'>) => Promise<Memory>;
  updateMemory: (memory: Memory) => Promise<void>;
  deleteMemory: (id: string) => Promise<void>;

  // Creator Videos
  createCreatorVideo: (video: Omit<CreatorVideo, 'id'>) => Promise<CreatorVideo>;
  updateCreatorVideo: (video: CreatorVideo) => Promise<void>;
  deleteCreatorVideo: (id: string) => Promise<void>;

  // Admin
  createAdminAlert: (alert: Omit<AdminAlert, 'id'>) => Promise<AdminAlert>;
  resolveAdminAlert: (id: string) => Promise<void>;

  // B2B
  createB2BOrder: (order: Omit<B2BOrder, 'id'>) => Promise<B2BOrder>;
  updateB2BOrderStatus: (id: string, status: string) => Promise<void>;

  // Intelligence
  createIntelligenceReport: (report: Omit<IntelligenceReport, 'id'>) => Promise<IntelligenceReport>;

  // Master Orders
  createMasterOrderChain: (chain: Omit<MasterOrderChain, 'id'>) => Promise<MasterOrderChain>;
  updateMasterOrderStep: (chainId: string, stepId: string, status: string) => Promise<void>;

  // Community
  createCommunityPost: (post: Omit<CommunityPost, 'id'>) => Promise<CommunityPost>;
  likeCommunityPost: (id: string) => Promise<void>;
  deleteCommunityPost: (id: string) => Promise<void>;

  // Chat
  sendChatMessage: (threadId: string, message: any) => Promise<void>;

  // Notifications
  addNotification: (notification: Omit<Notification, 'id'>) => Promise<Notification>;
  markNotificationRead: (id: string) => Promise<void>;

  // Life Vault
  addLifeVaultItem: (item: Omit<LifeVaultItem, 'id'>) => Promise<LifeVaultItem>;
  updateLifeVaultItem: (item: LifeVaultItem) => Promise<void>;

  // Drivers
  addDriver: (driver: Omit<Driver, 'id'>) => Promise<Driver>;
  updateDriverStatus: (id: string, available: boolean) => Promise<void>;

  // Kombi Routes
  addKombiRoute: (route: Omit<KombiRoute, 'id'>) => Promise<KombiRoute>;
  updateKombiRoute: (route: KombiRoute) => Promise<void>;

  // Parcel
  addParcelDelivery: (parcel: Omit<ParcelDeliveryOption, 'id'>) => Promise<ParcelDeliveryOption>;

  // Errand Services
  addErrandService: (service: Omit<ErrandService, 'id'>) => Promise<ErrandService>;

  // Utility
  resetDemo: () => void;
}

const DemoContext = createContext<DemoContextType | undefined>(undefined);

export const DemoProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(demoReducer, initialMockData);

  // Simulate network latency for realistic feel (600ms standard)
  const simulateDelay = (ms: number = 600) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

  // Generate unique IDs
  const generateId = (prefix: string) =>
    `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  // --- CRUD Implementations ---

  // Rides
  const createRideBooking = async (rideData: Omit<RideBooking, 'id'>) => {
    await simulateDelay();
    const newRide: RideBooking = { ...rideData } as RideBooking;
    dispatch({ type: 'ADD_RIDE_BOOKING', payload: newRide });
    return newRide;
  };

  const updateRideStatus = async (id: string, status: string) => {
    await simulateDelay(400);
    dispatch({ type: 'UPDATE_RIDE_STATUS', payload: { id, status } });
  };

  const deleteRideBooking = async (id: string) => {
    await simulateDelay(400);
    dispatch({ type: 'DELETE_RIDE_BOOKING', payload: id });
  };

  // Orders
  const createOrder = async (orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => {
    await simulateDelay();
    const now = new Date().toISOString();
    const newOrder: Order = {
      ...orderData,
      id: generateId('order'),
      createdAt: now,
      updatedAt: now,
    } as Order;
    dispatch({ type: 'ADD_ORDER', payload: newOrder });
    return newOrder;
  };

  const updateOrderStatus = async (id: string, status: string) => {
    await simulateDelay(400);
    dispatch({ type: 'UPDATE_ORDER_STATUS', payload: { id, status } });
  };

  const deleteOrder = async (id: string) => {
    await simulateDelay(400);
    dispatch({ type: 'DELETE_ORDER', payload: id });
  };

  // Products
  const createProduct = async (productData: Omit<Product, 'id'>) => {
    await simulateDelay();
    const newProduct: Product = {
      ...productData,
      id: generateId('prod'),
    } as Product;
    dispatch({ type: 'ADD_PRODUCT', payload: newProduct });
    return newProduct;
  };

  const updateProduct = async (product: Product) => {
    await simulateDelay();
    dispatch({ type: 'UPDATE_PRODUCT', payload: product });
  };

  const deleteProduct = async (id: string) => {
    await simulateDelay(400);
    dispatch({ type: 'DELETE_PRODUCT', payload: id });
  };

  // Restaurants
  const createRestaurant = async (restaurantData: Omit<Restaurant, 'id'>) => {
    await simulateDelay();
    const newRestaurant: Restaurant = {
      ...restaurantData,
      id: generateId('rest'),
    } as Restaurant;
    dispatch({ type: 'ADD_RESTAURANT', payload: newRestaurant });
    return newRestaurant;
  };

  const updateRestaurant = async (restaurant: Restaurant) => {
    await simulateDelay();
    dispatch({ type: 'UPDATE_RESTAURANT', payload: restaurant });
  };

  const deleteRestaurant = async (id: string) => {
    await simulateDelay(400);
    dispatch({ type: 'DELETE_RESTAURANT', payload: id });
  };

  // Menu Items
  const createMenuItem = async (itemData: Omit<MenuItem, 'id'>) => {
    await simulateDelay();
    const newItem: MenuItem = {
      ...itemData,
      id: generateId('menu'),
    } as MenuItem;
    dispatch({ type: 'ADD_MENU_ITEM', payload: newItem });
    return newItem;
  };

  const updateMenuItem = async (item: MenuItem) => {
    await simulateDelay();
    dispatch({ type: 'UPDATE_MENU_ITEM', payload: item });
  };

  const deleteMenuItem = async (id: string) => {
    await simulateDelay(400);
    dispatch({ type: 'DELETE_MENU_ITEM', payload: id });
  };

  // Tasks
  const createTask = async (taskData: Omit<Task, 'id'>) => {
    await simulateDelay();
    const newTask: Task = {
      ...taskData,
      id: generateId('task'),
    } as Task;
    dispatch({ type: 'ADD_TASK', payload: newTask });
    return newTask;
  };

  const updateTaskStatus = async (id: string, status: string) => {
    await simulateDelay(400);
    dispatch({ type: 'UPDATE_TASK_STATUS', payload: { id, status } });
  };

  const deleteTask = async (id: string) => {
    await simulateDelay(400);
    dispatch({ type: 'DELETE_TASK', payload: id });
  };

  // Taskers
  const createTasker = async (taskerData: Omit<Tasker, 'id'>) => {
    await simulateDelay();
    const newTasker: Tasker = {
      ...taskerData,
      id: generateId('tasker'),
    } as Tasker;
    dispatch({ type: 'ADD_TASKER', payload: newTasker });
    return newTasker;
  };

  const updateTasker = async (tasker: Tasker) => {
    await simulateDelay();
    dispatch({ type: 'UPDATE_TASKER', payload: tasker });
  };

  const deleteTasker = async (id: string) => {
    await simulateDelay(400);
    dispatch({ type: 'DELETE_TASKER', payload: id });
  };

  // Transactions
  const createTransaction = async (transactionData: Omit<WalletTransaction, 'id'>) => {
    await simulateDelay();
    const newTransaction: WalletTransaction = {
      ...transactionData,
      id: generateId('txn'),
    } as WalletTransaction;
    dispatch({ type: 'ADD_TRANSACTION', payload: newTransaction });
    return newTransaction;
  };

  const deleteTransaction = async (id: string) => {
    await simulateDelay(400);
    dispatch({ type: 'DELETE_TRANSACTION', payload: id });
  };

  // Memories
  const createMemory = async (memoryData: Omit<Memory, 'id'>) => {
    await simulateDelay();
    const newMemory: Memory = {
      ...memoryData,
      id: generateId('mem'),
    } as Memory;
    dispatch({ type: 'ADD_MEMORY', payload: newMemory });
    return newMemory;
  };

  const updateMemory = async (memory: Memory) => {
    await simulateDelay();
    dispatch({ type: 'UPDATE_MEMORY', payload: memory });
  };

  const deleteMemory = async (id: string) => {
    await simulateDelay(400);
    dispatch({ type: 'DELETE_MEMORY', payload: id });
  };

  // Creator Videos
  const createCreatorVideo = async (videoData: Omit<CreatorVideo, 'id'>) => {
    await simulateDelay();
    const newVideo: CreatorVideo = {
      ...videoData,
      id: generateId('video'),
    } as CreatorVideo;
    dispatch({ type: 'ADD_CREATOR_VIDEO', payload: newVideo });
    return newVideo;
  };

  const updateCreatorVideo = async (video: CreatorVideo) => {
    await simulateDelay();
    dispatch({ type: 'UPDATE_CREATOR_VIDEO', payload: video });
  };

  const deleteCreatorVideo = async (id: string) => {
    await simulateDelay(400);
    dispatch({ type: 'DELETE_CREATOR_VIDEO', payload: id });
  };

  // Admin
  const createAdminAlert = async (alertData: Omit<AdminAlert, 'id'>) => {
    await simulateDelay();
    const newAlert: AdminAlert = {
      ...alertData,
      id: generateId('alert'),
    } as AdminAlert;
    dispatch({ type: 'ADD_ADMIN_ALERT', payload: newAlert });
    return newAlert;
  };

  const resolveAdminAlert = async (id: string) => {
    await simulateDelay(400);
    dispatch({ type: 'RESOLVE_ADMIN_ALERT', payload: id });
  };

  // B2B
  const createB2BOrder = async (orderData: Omit<B2BOrder, 'id'>) => {
    await simulateDelay();
    const newOrder: B2BOrder = {
      ...orderData,
      id: generateId('b2b'),
    } as B2BOrder;
    dispatch({ type: 'ADD_B2B_ORDER', payload: newOrder });
    return newOrder;
  };

  const updateB2BOrderStatus = async (id: string, status: string) => {
    await simulateDelay(400);
    dispatch({ type: 'UPDATE_B2B_ORDER_STATUS', payload: { id, status } });
  };

  // Intelligence
  const createIntelligenceReport = async (reportData: Omit<IntelligenceReport, 'id'>) => {
    await simulateDelay();
    const newReport: IntelligenceReport = {
      ...reportData,
      id: generateId('intel'),
    } as IntelligenceReport;
    dispatch({ type: 'ADD_INTELLIGENCE_REPORT', payload: newReport });
    return newReport;
  };

  // Master Orders
  const createMasterOrderChain = async (chainData: Omit<MasterOrderChain, 'id'>) => {
    await simulateDelay();
    const newChain: MasterOrderChain = {
      ...chainData,
      id: generateId('chain'),
    } as MasterOrderChain;
    dispatch({ type: 'ADD_MASTER_ORDER_CHAIN', payload: newChain });
    return newChain;
  };

  const updateMasterOrderStep = async (chainId: string, stepId: string, status: string) => {
    await simulateDelay(400);
    dispatch({ type: 'UPDATE_MASTER_ORDER_STEP', payload: { chainId, stepId, status } });
  };

  // Community
  const createCommunityPost = async (postData: Omit<CommunityPost, 'id'>) => {
    await simulateDelay();
    const newPost: CommunityPost = {
      ...postData,
      id: generateId('post'),
    } as CommunityPost;
    dispatch({ type: 'ADD_COMMUNITY_POST', payload: newPost });
    return newPost;
  };

  const likeCommunityPost = async (id: string) => {
    await simulateDelay(200);
    dispatch({ type: 'LIKE_COMMUNITY_POST', payload: id });
  };

  const deleteCommunityPost = async (id: string) => {
    await simulateDelay(400);
    dispatch({ type: 'DELETE_COMMUNITY_POST', payload: id });
  };

  // Chat
  const sendChatMessage = async (threadId: string, message: any) => {
    await simulateDelay(300);
    dispatch({ type: 'ADD_CHAT_MESSAGE', payload: { threadId, message } });
  };

  // Notifications
  const addNotification = async (notificationData: Omit<Notification, 'id'>) => {
    await simulateDelay();
    const newNotification: Notification = {
      ...notificationData,
      id: generateId('notif'),
    } as Notification;
    dispatch({ type: 'ADD_NOTIFICATION', payload: newNotification });
    return newNotification;
  };

  const markNotificationRead = async (id: string) => {
    await simulateDelay(200);
    dispatch({ type: 'MARK_NOTIFICATION_READ', payload: id });
  };

  // Life Vault
  const addLifeVaultItem = async (itemData: Omit<LifeVaultItem, 'id'>) => {
    await simulateDelay();
    const newItem: LifeVaultItem = {
      ...itemData,
      id: generateId('vault'),
    } as LifeVaultItem;
    dispatch({ type: 'ADD_LIFE_VAULT_ITEM', payload: newItem });
    return newItem;
  };

  const updateLifeVaultItem = async (item: LifeVaultItem) => {
    await simulateDelay();
    dispatch({ type: 'UPDATE_LIFE_VAULT_ITEM', payload: item });
  };

  // Drivers
  const addDriver = async (driverData: Omit<Driver, 'id'>) => {
    await simulateDelay();
    const newDriver: Driver = {
      ...driverData,
      id: generateId('drv'),
    } as Driver;
    dispatch({ type: 'ADD_DRIVER', payload: newDriver });
    return newDriver;
  };

  const updateDriverStatus = async (id: string, available: boolean) => {
    await simulateDelay(300);
    dispatch({ type: 'UPDATE_DRIVER_STATUS', payload: { id, available } });
  };

  // Kombi Routes
  const addKombiRoute = async (routeData: Omit<KombiRoute, 'id'>) => {
    await simulateDelay();
    const newRoute: KombiRoute = {
      ...routeData,
      id: generateId('kombi'),
    } as KombiRoute;
    dispatch({ type: 'ADD_KOMBI_ROUTE', payload: newRoute });
    return newRoute;
  };

  const updateKombiRoute = async (route: KombiRoute) => {
    await simulateDelay();
    dispatch({ type: 'UPDATE_KOMBI_ROUTE', payload: route });
  };

  // Parcel
  const addParcelDelivery = async (parcelData: Omit<ParcelDeliveryOption, 'id'>) => {
    await simulateDelay();
    const newParcel: ParcelDeliveryOption = {
      ...parcelData,
      id: generateId('parcel'),
    } as ParcelDeliveryOption;
    dispatch({ type: 'ADD_PARCEL_DELIVERY', payload: newParcel });
    return newParcel;
  };

  // Errand Services
  const addErrandService = async (serviceData: Omit<ErrandService, 'id'>) => {
    await simulateDelay();
    const newService: ErrandService = {
      ...serviceData,
      id: generateId('svc'),
    } as ErrandService;
    dispatch({ type: 'ADD_ERRAND_SERVICE', payload: newService });
    return newService;
  };

  // Reset
  const resetDemo = () => {
    dispatch({ type: 'RESET_DEMO' });
  };

  const value: DemoContextType = {
    state,
    dispatch,
    simulateDelay,

    // Rides
    createRideBooking,
    updateRideStatus,
    deleteRideBooking,

    // Orders
    createOrder,
    updateOrderStatus,
    deleteOrder,

    // Products
    createProduct,
    updateProduct,
    deleteProduct,

    // Restaurants
    createRestaurant,
    updateRestaurant,
    deleteRestaurant,

    // Menu Items
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,

    // Tasks
    createTask,
    updateTaskStatus,
    deleteTask,

    // Taskers
    createTasker,
    updateTasker,
    deleteTasker,

    // Transactions
    createTransaction,
    deleteTransaction,

    // Memories
    createMemory,
    updateMemory,
    deleteMemory,

    // Creator
    createCreatorVideo,
    updateCreatorVideo,
    deleteCreatorVideo,

    // Admin
    createAdminAlert,
    resolveAdminAlert,

    // B2B
    createB2BOrder,
    updateB2BOrderStatus,

    // Intelligence
    createIntelligenceReport,

    // Master Orders
    createMasterOrderChain,
    updateMasterOrderStep,

    // Community
    createCommunityPost,
    likeCommunityPost,
    deleteCommunityPost,

    // Chat
    sendChatMessage,

    // Notifications
    addNotification,
    markNotificationRead,

    // Life Vault
    addLifeVaultItem,
    updateLifeVaultItem,

    // Drivers
    addDriver,
    updateDriverStatus,

    // Kombi
    addKombiRoute,
    updateKombiRoute,

    // Parcel
    addParcelDelivery,

    // Errand Services
    addErrandService,

    // Utility
    resetDemo,
  };

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
};

export const useDemoStore = () => {
  const context = useContext(DemoContext);
  if (!context) throw new Error('useDemoStore must be used within DemoProvider');
  return context;
};
