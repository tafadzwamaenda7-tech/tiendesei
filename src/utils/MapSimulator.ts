/**
 * Map Simulator for Tiendesei
 * Handles smooth vehicle interpolation, route following, and real-time position updates
 */

import { Coordinate, GeoEngine } from './GeoEngine';

export interface VehicleState {
  id: string;
  type: 'car' | 'bike' | 'truck' | 'kombi' | 'bus';
  currentPosition: Coordinate;
  targetPosition: Coordinate;
  route: Coordinate[];
  currentRouteIndex: number;
  speedKmh: number;
  heading: number;
  status: 'idle' | 'moving' | 'arrived' | 'waiting';
  tripId?: string;
}

export class MapSimulator {
  private vehicles: Map<string, VehicleState> = new Map();
  private animationFrameId: number | null = null;
  private lastUpdateTime: number = 0;
  private updateIntervalMs: number = 16; // ~60 FPS

  constructor() {
    this.startSimulation();
  }

  /**
   * Register a new vehicle to simulate
   */
  registerVehicle(vehicle: VehicleState): void {
    this.vehicles.set(vehicle.id, vehicle);
  }

  /**
   * Remove a vehicle from simulation
   */
  unregisterVehicle(vehicleId: string): void {
    this.vehicles.delete(vehicleId);
  }

  /**
   * Update vehicle target and route
   */
  setVehicleRoute(vehicleId: string, route: Coordinate[], target: Coordinate): void {
    const vehicle = this.vehicles.get(vehicleId);
    if (vehicle) {
      vehicle.route = route;
      vehicle.targetPosition = target;
      vehicle.currentRouteIndex = 0;
      vehicle.status = 'moving';
    }
  }

  /**
   * Start the animation loop
   */
  private startSimulation(): void {
    const animate = (timestamp: number) => {
      if (timestamp - this.lastUpdateTime >= this.updateIntervalMs) {
        this.updateAllVehicles(timestamp);
        this.lastUpdateTime = timestamp;
      }
      this.animationFrameId = requestAnimationFrame(animate);
    };
    this.animationFrameId = requestAnimationFrame(animate);
  }

  /**
   * Stop the animation loop
   */
  stopSimulation(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  /**
   * Update all vehicles positions
   */
  private updateAllVehicles(timestamp: number): void {
    const deltaTime = this.updateIntervalMs / 1000; // seconds

    this.vehicles.forEach((vehicle) => {
      if (vehicle.status !== 'moving' || vehicle.route.length === 0) {
        return;
      }

      // Calculate distance to move this frame
      const distanceToMoveKm = (vehicle.speedKmh * deltaTime) / 3600;

      // Get current segment
      const currentIndex = vehicle.currentRouteIndex;
      if (currentIndex >= vehicle.route.length - 1) {
        vehicle.status = 'arrived';
        return;
      }

      const startPoint = vehicle.route[currentIndex];
      const endPoint = vehicle.route[currentIndex + 1];
      const segmentDistance = GeoEngine.getDistance(startPoint, endPoint);

      // Check if we've reached this waypoint
      if (GeoEngine.isWithinRadius(vehicle.currentPosition, endPoint, 10)) {
        vehicle.currentRouteIndex++;
        return;
      }

      // Calculate progress along current segment
      const progress = distanceToMoveKm / segmentDistance;
      
      if (progress >= 1) {
        // Move to next segment
        vehicle.currentRouteIndex++;
        vehicle.currentPosition = { ...endPoint };
      } else {
        // Interpolate along current segment
        vehicle.currentPosition = GeoEngine.interpolate(startPoint, endPoint, progress);
        vehicle.heading = GeoEngine.getBearing(startPoint, endPoint);
      }
    });
  }

  /**
   * Get current position of a vehicle
   */
  getVehiclePosition(vehicleId: string): Coordinate | null {
    const vehicle = this.vehicles.get(vehicleId);
    return vehicle ? vehicle.currentPosition : null;
  }

  /**
   * Get all active vehicles
   */
  getAllVehicles(): VehicleState[] {
    return Array.from(this.vehicles.values());
  }

  /**
   * Generate a simulated route (mocking OSRM/Google Directions)
   */
  static generateMockRoute(start: Coordinate, end: Coordinate, points: number = 20): Coordinate[] {
    const route: Coordinate[] = [start];
    
    for (let i = 1; i < points; i++) {
      const t = i / points;
      // Add some curvature to simulate roads
      const curveOffset = Math.sin(t * Math.PI) * 0.005 * (Math.random() > 0.5 ? 1 : -1);
      
      const lat = start.latitude + (end.latitude - start.latitude) * t + curveOffset;
      const lon = start.longitude + (end.longitude - start.longitude) * t;
      
      route.push({ latitude: lat, longitude: lon });
    }
    
    route.push(end);
    return route;
  }
}

// Singleton instance
export const mapSimulator = new MapSimulator();
