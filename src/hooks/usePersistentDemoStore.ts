import { useState, useEffect, useCallback, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { DemoState, RideBooking, Order, Task, Notification, DemoStoreActions } from './types';
import { initialDemoState } from './initialState';
import { simulateRideRequest, simulateOrderUpdate, simulateTaskAssignment } from './simulationLogic';

// Simple in-memory persistence for demo (replace with AsyncStorage when installed)
const STORAGE_KEY = 'tiendesei_demo_state';
let memoryStore: any = null;

export const usePersistentDemoStore = () => {
  const [state, setState] = useState<DemoState>(initialDemoState);
  const [isLoading, setIsLoading] = useState(true);
  const simulationTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Load persisted data on mount
  useEffect(() => {
    const loadPersistedState = async () => {
      try {
        // Try AsyncStorage first, fallback to memory
        let stored = null;
        try {
          const AsyncStorage = require('@react-native-async-storage/async-storage').default;
          stored = await AsyncStorage.getItem(STORAGE_KEY);
        } catch (e) {
          stored = memoryStore;
        }
        
        if (stored) {
          const parsed = typeof stored === 'string' ? JSON.parse(stored) : stored;
          setState({ ...initialDemoState, ...parsed });
        }
      } catch (error) {
        console.error('Failed to load persisted state:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadPersistedState();
  }, []);

  // 2. Persist data on change
  useEffect(() => {
    if (!isLoading) {
      const saveState = async () => {
        try {
          try {
            const AsyncStorage = require('@react-native-async-storage/async-storage').default;
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
          } catch (e) {
            memoryStore = state;
          }
        } catch (error) {
          console.error('Failed to save state:', error);
        }
      };
      const timeoutId = setTimeout(saveState, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [state, isLoading]);

  // 3. Real-Time Simulation Engine
  useEffect(() => {
    if (!isLoading && (state.userRole === 'driver' || state.userRole === 'tasker' || state.userRole === 'merchant')) {
      simulationTimerRef.current = setInterval(() => {
        const now = new Date();
        
        if (state.userRole === 'driver' && state.isOnline && Math.random() > 0.7) {
          const newRide = simulateRideRequest(state.currentUserLocation);
          addNotification({
            id: `notif-${Date.now()}`,
            type: 'ride_request',
            title: 'New Ride Request',
            message: `${newRide.pickupAddress} to ${newRide.dropoffAddress}`,
            data: newRide,
            timestamp: now.toISOString(),
            read: false,
          });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }

        if (state.userRole === 'merchant' && Math.random() > 0.8) {
          const update = simulateOrderUpdate(state.activeOrders);
          if (update) {
            updateOrderStatus(update.orderId, update.newStatus);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          }
        }

        if (state.userRole === 'tasker' && state.isAvailable && Math.random() > 0.75) {
          const newTask = simulateTaskAssignment();
          addNotification({
            id: `notif-${Date.now()}`,
            type: 'task_assignment',
            title: 'New Task Available',
            message: `Earn $${newTask.budget} for ${newTask.title}`,
            data: newTask,
            timestamp: now.toISOString(),
            read: false,
          });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }

      }, 5000);
    }

    return () => {
      if (simulationTimerRef.current) clearInterval(simulationTimerRef.current);
    };
  }, [isLoading, state.userRole, state.isOnline, state.isAvailable, state.activeOrders, state.currentUserLocation]);

  const addNotification = useCallback((notification: Notification) => {
    setState(prev => ({
      ...prev,
      notifications: [notification, ...prev.notifications],
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => 
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const createRideBooking = useCallback((booking: Omit<RideBooking, 'id' | 'status' | 'createdAt'>) => {
    const newBooking: RideBooking = {
      ...booking,
      id: `ride-${Date.now()}`,
      status: 'searching',
      createdAt: new Date().toISOString(),
    };
    
    setState(prev => ({
      ...prev,
      activeRide: newBooking,
      rideHistory: [newBooking, ...prev.rideHistory],
    }));
    
    Haptics.selectionAsync();
    return newBooking;
  }, []);

  const updateRideStatus = useCallback((id: string, status: RideBooking['status']) => {
    setState(prev => {
      const updatedHistory = prev.rideHistory.map(r => 
        r.id === id ? { ...r, status } : r
      );
      const updatedActive = prev.activeRide?.id === id ? { ...prev.activeRide, status } : prev.activeRide;
      
      return {
        ...prev,
        rideHistory: updatedHistory,
        activeRide: status === 'completed' || status === 'cancelled' ? null : updatedActive,
      };
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  const createOrder = useCallback((order: Omit<Order, 'id' | 'status' | 'createdAt'>) => {
    const newOrder: Order = {
      ...order,
      id: `ORD-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setState(prev => ({
      ...prev,
      activeOrders: [...prev.activeOrders, newOrder],
      orderHistory: [newOrder, ...prev.orderHistory],
    }));

    Haptics.selectionAsync();
    return newOrder;
  }, []);

  const updateOrderStatus = useCallback((id: string, status: Order['status']) => {
    setState(prev => ({
      ...prev,
      activeOrders: prev.activeOrders.filter(o => o.id !== id),
      orderHistory: prev.orderHistory.map(o => 
        o.id === id ? { ...o, status } : o
      ),
    }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  const acceptTask = useCallback((task: Task) => {
    setState(prev => ({
      ...prev,
      activeTasks: [...prev.activeTasks, { ...task, status: 'accepted' }],
      isAvailable: false,
    }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const completeTask = useCallback((taskId: string) => {
    setState(prev => ({
      ...prev,
      activeTasks: prev.activeTasks.filter(t => t.id !== taskId),
      completedTasks: [...prev.completedTasks, { id: taskId, status: 'completed' } as Task],
      isAvailable: true,
    }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const toggleOnlineStatus = useCallback(() => {
    setState(prev => ({ ...prev, isOnline: !prev.isOnline }));
    Haptics.selectionAsync();
  }, []);

  const toggleAvailableStatus = useCallback(() => {
    setState(prev => ({ ...prev, isAvailable: !prev.isAvailable }));
    Haptics.selectionAsync();
  }, []);

  const resetDemoData = useCallback(async () => {
    try {
      try {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        memoryStore = null;
      }
    } catch (error) {
      console.error('Failed to reset:', error);
    }
    setState(initialDemoState);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }, []);

  return {
    state,
    isLoading,
    actions: {
      createRideBooking,
      updateRideStatus,
      createOrder,
      updateOrderStatus,
      acceptTask,
      completeTask,
      toggleOnlineStatus,
      toggleAvailableStatus,
      addNotification,
      markNotificationRead,
      resetDemoData,
    },
  };
};
