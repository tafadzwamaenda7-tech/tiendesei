import { useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { realtimeEngine, RTEventType, RTEvent } from '../services/realtimeEngine';

export function useRealtimeEvent(
  eventType: RTEventType,
  handler: (event: RTEvent) => void,
  deps: any[] = []
): void {
  const { emit } = useApp();

  useEffect(() => {
    realtimeEngine.configure(emit);
    const unsubscribe = realtimeEngine.on(eventType, handler);
    return unsubscribe;
  }, [eventType, ...deps]);
}
