import { useEffect } from 'react';
import { useApp, TrinityEventType, TrinityEvent } from '../store/AppContext';

export function useTrinity(
  eventType: TrinityEventType,
  handler: (event: TrinityEvent) => void,
  deps: any[] = []
) {
  const { subscribe } = useApp();

  useEffect(() => {
    const unsubscribe = subscribe(eventType, handler);
    return unsubscribe;
  }, [eventType, ...deps]);
}
