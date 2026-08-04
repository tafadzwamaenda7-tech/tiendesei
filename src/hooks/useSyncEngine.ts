import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNetworkStatus } from './useNetworkStatus';

const SYNC_KEY = '@tiendesei/sync_pending';
const CACHE_KEY = '@tiendesei/cache';

export interface PendingAction {
  id: string;
  type: string;
  payload: any;
  timestamp: number;
  retries: number;
}

export function useSyncEngine() {
  const { isConnected, quality } = useNetworkStatus();
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const queueRef = useRef<PendingAction[]>([]);

  const loadQueue = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(SYNC_KEY);
      if (raw) queueRef.current = JSON.parse(raw);
      setPendingCount(queueRef.current.length);
    } catch {
      /* ignore */
    }
  }, []);

  const persistQueue = useCallback(async () => {
    try {
      await AsyncStorage.setItem(SYNC_KEY, JSON.stringify(queueRef.current));
      setPendingCount(queueRef.current.length);
    } catch {
      /* ignore */
    }
  }, []);

  const processQueue = useCallback(async () => {
    if (isSyncing || queueRef.current.length === 0) return;
    setIsSyncing(true);

    const batch = [...queueRef.current];
    const failed: PendingAction[] = [];

    for (const action of batch) {
      try {
        const success = await tryProcess(action);
        if (success) {
          queueRef.current = queueRef.current.filter((a) => a.id !== action.id);
        } else {
          failed.push({ ...action, retries: action.retries + 1 });
        }
      } catch {
        failed.push({ ...action, retries: action.retries + 1 });
      }
    }

    const retryable = failed.filter((f) => f.retries < 3);
    const dead = failed.filter((f) => f.retries >= 3);

    queueRef.current = [
      ...queueRef.current.filter((a) => !dead.some((d) => d.id === a.id)),
      ...retryable,
    ];
    await persistQueue();
    setIsSyncing(false);
  }, [isSyncing, persistQueue]);

  const enqueue = useCallback(
    async (action: Omit<PendingAction, 'id' | 'timestamp' | 'retries'>) => {
      const entry: PendingAction = {
        ...action,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: Date.now(),
        retries: 0,
      };
      queueRef.current.push(entry);
      await persistQueue();

      if (isConnected) processQueue();
    },
    [isConnected, persistQueue, processQueue]
  );

  useEffect(() => {
    loadQueue();
  }, []);

  useEffect(() => {
    if (isConnected && queueRef.current.length > 0) processQueue();
  }, [isConnected]);

  const getCache = useCallback(async <T>(key: string): Promise<T | null> => {
    try {
      const raw = await AsyncStorage.getItem(`${CACHE_KEY}/${key}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const setCache = useCallback(async <T>(key: string, data: T) => {
    try {
      await AsyncStorage.setItem(`${CACHE_KEY}/${key}`, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }, []);

  return { pendingCount, isSyncing, enqueue, processQueue, getCache, setCache, loadQueue };
}

async function tryProcess(action: PendingAction): Promise<boolean> {
  await new Promise((r) => setTimeout(r, 500));
  return true;
}
