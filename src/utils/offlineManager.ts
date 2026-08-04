import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ConnectivityCallback = (isOnline: boolean) => void;

class OfflineManager {
  isOnline: boolean = true;
  private listeners: Set<ConnectivityCallback> = new Set();

  addListener(cb: ConnectivityCallback): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private notify(isOnline: boolean) {
    this.listeners.forEach((cb) => cb(isOnline));
  }

  async checkConnectivity(): Promise<boolean> {
    try {
      const { default: NetInfo } = await import('@react-native-community/netinfo');
      const state = await NetInfo.fetch();
      const online = state.isConnected === true && state.isInternetReachable === true;
      this.isOnline = online;
      this.notify(online);
      return online;
    } catch {
      this.isOnline = true;
      return true;
    }
  }

  onConnectivityChange(isOnline: boolean) {
    this.isOnline = isOnline;
    this.notify(isOnline);
  }

  async getCachedData<T = unknown>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(`cache:${key}`);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  async setCachedData(key: string, data: unknown): Promise<void> {
    try {
      const payload = JSON.stringify({ data, timestamp: Date.now() });
      await AsyncStorage.setItem(`cache:${key}`, payload);
    } catch {
      /* noop */
    }
  }

  async isDataStale(key: string, maxAgeMs: number): Promise<boolean> {
    try {
      const raw = await AsyncStorage.getItem(`cache:${key}`);
      if (!raw) return true;
      const { timestamp } = JSON.parse(raw);
      return Date.now() - timestamp > maxAgeMs;
    } catch {
      return true;
    }
  }

  async syncPendingActions(): Promise<unknown[]> {
    try {
      const raw = await AsyncStorage.getItem('pendingActions');
      if (!raw) return [];
      return JSON.parse(raw) as unknown[];
    } catch {
      return [];
    }
  }

  async addPendingAction(action: unknown): Promise<void> {
    try {
      const existing = await this.syncPendingActions();
      existing.push(action);
      await AsyncStorage.setItem('pendingActions', JSON.stringify(existing));
    } catch {
      /* noop */
    }
  }

  async getPendingCount(): Promise<number> {
    const actions = await this.syncPendingActions();
    return actions.length;
  }
}

export const offlineManager = new OfflineManager();

export function useOfflineStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const [lastSync, setLastSync] = useState<string>('Just now');
  const [pendingActions, setPendingActions] = useState(0);

  useEffect(() => {
    const unsub = offlineManager.addListener(setIsOnline);
    offlineManager.checkConnectivity();
    offlineManager.getPendingCount().then(setPendingActions);
    return unsub;
  }, []);

  return { isOnline, lastSync, pendingActions };
}
