import { useState, useEffect, useCallback } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

export type ConnectionQuality = 'offline' | 'poor' | 'good' | 'excellent';

export interface NetworkStatus {
  isConnected: boolean;
  quality: ConnectionQuality;
  type: string | null;
  isMetered: boolean | null;
}

interface UseNetworkStatusReturn extends NetworkStatus {
  queueAction: (action: () => Promise<void>) => void;
  pendingActions: number;
}

/**
 * Senior-Level Network Monitoring Hook
 * Detects connectivity changes and queues actions for offline execution.
 */
export function useNetworkStatus(): UseNetworkStatusReturn {
  const [status, setStatus] = useState<NetworkStatus>({
    isConnected: true,
    quality: 'good',
    type: null,
    isMetered: null,
  });
  
  const [actionQueue, setActionQueue] = useState<(() => Promise<void>)[]>([]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      const isConnected = 'isConnected' in state ? (state.isConnected ?? true) : true;
      const rawType = 'type' in state ? (state as any).type : null;
      let quality: ConnectionQuality = 'good';
      
      if (!isConnected) {
        quality = 'offline';
      } else if (rawType === 'cellular') {
        quality = 'poor';
      } else if (rawType === 'wifi' || rawType === 'ethernet') {
        quality = 'excellent';
      }

      const stateType = rawType;
      const isMetered = 'isMetered' in state ? (state as any).isMetered : null;
      
      setStatus({
        isConnected,
        quality,
        type: stateType,
        isMetered,
      });

      // If we just came back online, execute queued actions
      if (isConnected && actionQueue.length > 0 && quality !== 'offline') {
        executeQueuedActions();
      }
    });

    // Initial check
    NetInfo.fetch().then((state) => {
      const isConnected = state.isConnected ?? true;
      setStatus(prev => ({ ...prev, isConnected }));
    });

    return () => unsubscribe();
  }, [actionQueue]);

  const executeQueuedActions = async () => {
    console.log(`[Network] Executing ${actionQueue.length} queued actions...`);
    
    const queue = [...actionQueue];
    setActionQueue([]);

    for (const action of queue) {
      try {
        await action();
      } catch (error) {
        console.error('[Network] Queued action failed:', error);
        // Re-queue failed actions
        setActionQueue((prev) => [...prev, action]);
      }
    }
  };

  const queueAction = useCallback((action: () => Promise<void>) => {
    if (!status.isConnected) {
      console.log('[Network] Offline - Action queued');
      setActionQueue((prev) => [...prev, action]);
    } else {
      // Execute immediately if online
      action().catch(console.error);
    }
  }, [status.isConnected]);

  return {
    ...status,
    queueAction,
    pendingActions: actionQueue.length,
  };
}
