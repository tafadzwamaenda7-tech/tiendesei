export type RTEventType =
  | 'location:update'
  | 'ride:status'
  | 'order:status'
  | 'errand:status'
  | 'driver:found'
  | 'eta:update'
  | 'chat:new_message'
  | 'surge:update'
  | 'auction:tick'
  | 'auction:accepted';

export interface RTEvent {
  type: RTEventType;
  payload: Record<string, any>;
  timestamp: number;
}

export type RTListener = (event: RTEvent) => void;

interface SimulatedStream {
  type: RTEventType;
  intervalMs: number;
  generator: () => Record<string, any>;
  active: boolean;
  timeoutId?: ReturnType<typeof setInterval>;
}

class RealtimeEngine {
  private streams: Map<string, SimulatedStream> = new Map();
  private listeners: Map<RTEventType, Set<RTListener>> = new Map();
  private emitFn?: (event: any) => void;
  private connectionStatus: 'disconnected' | 'connecting' | 'connected' = 'disconnected';
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  configure(emit: (event: any) => void): void {
    this.emitFn = emit;
  }

  connect(): boolean {
    if (this.connectionStatus === 'connected') return true;
    this.connectionStatus = 'connecting';
    this.reconnectAttempts = 0;
    this.connectionStatus = 'connected';
    return true;
  }

  disconnect(): void {
    this.stopAllStreams();
    this.connectionStatus = 'disconnected';
  }

  isConnected(): boolean {
    return this.connectionStatus === 'connected';
  }

  on(eventType: RTEventType, listener: RTListener): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(listener);
    return () => {
      this.listeners.get(eventType)?.delete(listener);
    };
  }

  off(eventType: RTEventType, listener: RTListener): void {
    this.listeners.get(eventType)?.delete(listener);
  }

  private emit(event: RTEvent): void {
    const handlers = this.listeners.get(event.type);
    if (handlers) handlers.forEach((fn) => fn(event));
    if (this.emitFn) {
      this.emitFn({ type: `rt:${event.type}`, payload: event.payload, timestamp: event.timestamp });
    }
  }

  startStream(id: string, config: Omit<SimulatedStream, 'active' | 'timeoutId'>): void {
    if (this.streams.has(id)) return;

    const stream: SimulatedStream = { ...config, active: true };
    this.streams.set(id, stream);
  }

  stopStream(id: string): void {
    const stream = this.streams.get(id);
    if (stream) {
      stream.active = false;
      if (stream.timeoutId) clearInterval(stream.timeoutId);
      this.streams.delete(id);
    }
  }

  stopAllStreams(): void {
    this.streams.forEach((s) => {
      s.active = false;
      if (s.timeoutId) clearInterval(s.timeoutId);
    });
    this.streams.clear();
  }

  startLocationSimulation(driverId: string, route: { lat: number; lng: number }[]): void {
    let step = 0;
    const id = `loc_${driverId}`;

    this.startStream(id, {
      type: 'location:update',
      intervalMs: 3000,
      generator: () => {
        if (step >= route.length) step = 0;
        const point = route[step];
        step++;
        return {
          driverId,
          lat: point.lat,
          lng: point.lng,
          speed: Math.random() * 30 + 10,
          heading: Math.random() * 360,
        };
      },
    });

    this.runStream(id);
  }

  startEtaSimulation(orderId: string, initialEta: number): void {
    let eta = initialEta;
    const id = `eta_${orderId}`;

    this.startStream(id, {
      type: 'eta:update',
      intervalMs: 10000,
      generator: () => {
        eta = Math.max(0, eta - (Math.random() * 0.5 + 0.3));
        return {
          orderId,
          etaMinutes: Math.round(eta * 10) / 10,
          trafficFactor: Math.random() * 0.3 + 0.85,
        };
      },
    });

    this.runStream(id);
  }

  startAuctionCountdown(auctionId: string, totalSeconds: number): void {
    let remaining = totalSeconds;
    const id = `auc_${auctionId}`;

    this.startStream(id, {
      type: 'auction:tick',
      intervalMs: 1000,
      generator: () => {
        remaining = Math.max(0, remaining - 1);
        const expired = remaining <= 0;
        if (expired) this.stopStream(id);
        return { auctionId, remainingSeconds: remaining, expired };
      },
    });

    this.runStream(id);
  }

  simulateEvent(event: RTEvent): void {
    this.emit(event);
  }

  private runStream(id: string): void {
    const stream = this.streams.get(id);
    if (!stream || !stream.active) return;

    const tick = () => {
      if (!stream.active) return;
      const payload = stream.generator();
      this.emit({ type: stream.type, payload, timestamp: Date.now() });
      stream.timeoutId = setTimeout(tick, stream.intervalMs);
    };

    tick();
  }
}

export const realtimeEngine = new RealtimeEngine();
