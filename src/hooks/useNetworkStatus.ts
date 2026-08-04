import { useState, useEffect, useCallback } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

export type ConnectionQuality = 'offline' | 'poor' | 'good' | 'excellent';

export interface NetworkStatus {
  isConnected: boolean;
  quality: ConnectionQuality;
  type: string | null;
  isMetered: boolean | null;
}

export function useNetworkStatus() {
  const [status, setStatus] = useState<NetworkStatus>({
    isConnected: true,
    quality: 'good',
    type: null,
    isMetered: null,
  });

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
    });

    return () => unsubscribe();
  }, []);

  return status;
}
