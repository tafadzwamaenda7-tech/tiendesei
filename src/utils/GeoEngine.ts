/**
 * Advanced Geo-Engine for Tiendesei
 * Implements Haversine distance, bearing calculation, linear interpolation,
 * and traffic-aware ETA estimation.
 */

export interface Coordinate {
  latitude: number;
  longitude: number;
}

export interface RouteSegment {
  start: Coordinate;
  end: Coordinate;
  distanceKm: number;
  durationMin: number;
  trafficLevel: 'low' | 'medium' | 'high' | 'severe';
  color: string;
}

export class GeoEngine {
  private static readonly EARTH_RADIUS_KM = 6371;

  /**
   * Calculates distance between two coordinates using Haversine formula
   */
  static getDistance(coord1: Coordinate, coord2: Coordinate): number {
    const lat1Rad = (coord1.latitude * Math.PI) / 180;
    const lat2Rad = (coord2.latitude * Math.PI) / 180;
    const deltaLat = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
    const deltaLon = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

    const a =
      Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
      Math.cos(lat1Rad) *
        Math.cos(lat2Rad) *
        Math.sin(deltaLon / 2) *
        Math.sin(deltaLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return this.EARTH_RADIUS_KM * c;
  }

  /**
   * Calculates bearing (direction) from coord1 to coord2 in degrees
   */
  static getBearing(coord1: Coordinate, coord2: Coordinate): number {
    const lat1Rad = (coord1.latitude * Math.PI) / 180;
    const lat2Rad = (coord2.latitude * Math.PI) / 180;
    const deltaLon = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

    const y = Math.sin(deltaLon) * Math.cos(lat2Rad);
    const x =
      Math.cos(lat1Rad) * Math.sin(lat2Rad) -
      Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(deltaLon);

    const bearingRad = Math.atan2(y, x);
    const bearingDeg = (bearingRad * 180) / Math.PI;
    return (bearingDeg + 360) % 360;
  }

  /**
   * Linear Interpolation between two coordinates
   * t: 0.0 to 1.0 (progress along the path)
   */
  static interpolate(coord1: Coordinate, coord2: Coordinate, t: number): Coordinate {
    const lat1Rad = (coord1.latitude * Math.PI) / 180;
    const lon1Rad = (coord1.longitude * Math.PI) / 180;
    const lat2Rad = (coord2.latitude * Math.PI) / 180;
    const lon2Rad = (coord2.longitude * Math.PI) / 180;

    const d = this.getDistance(coord1, coord2);
    
    // Prevent division by zero
    if (d < 0.0001) return { ...coord1 };

    const angularDist = d / this.EARTH_RADIUS_KM;
    const A = Math.sin((1 - t) * angularDist) / Math.sin(angularDist);
    const B = Math.sin(t * angularDist) / Math.sin(angularDist);

    const x = A * Math.cos(lat1Rad) * Math.cos(lon1Rad) + B * Math.cos(lat2Rad) * Math.cos(lon2Rad);
    const y = A * Math.cos(lat1Rad) * Math.sin(lon1Rad) + B * Math.cos(lat2Rad) * Math.sin(lon2Rad);
    const z = A * Math.sin(lat1Rad) + B * Math.sin(lat2Rad);

    const latRad = Math.atan2(z, Math.sqrt(x * x + y * y));
    const lonRad = Math.atan2(y, x);

    return {
      latitude: (latRad * 180) / Math.PI,
      longitude: (lonRad * 180) / Math.PI,
    };
  }

  /**
   * Calculates ETA based on distance, base speed, and traffic multipliers
   */
  static calculateETA(
    distanceKm: number,
    baseSpeedKmh: number,
    trafficFactor: number,
    stopPenaltyMin: number = 0
  ): number {
    if (baseSpeedKmh <= 0) return Infinity;
    const effectiveSpeed = baseSpeedKmh * trafficFactor;
    const travelTimeHours = distanceKm / effectiveSpeed;
    const travelTimeMin = travelTimeHours * 60;
    return Math.ceil(travelTimeMin + stopPenaltyMin);
  }

  /**
   * Generates simulated traffic levels for a route segment
   */
  static simulateTraffic(): { level: 'low' | 'medium' | 'high' | 'severe'; factor: number; color: string } {
    const rand = Math.random();
    if (rand > 0.85) {
      return { level: 'severe', factor: 0.4, color: '#FF0000' }; // 40% speed
    } else if (rand > 0.6) {
      return { level: 'high', factor: 0.6, color: '#FFA500' }; // 60% speed
    } else if (rand > 0.3) {
      return { level: 'medium', factor: 0.85, color: '#FFFF00' }; // 85% speed
    }
    return { level: 'low', factor: 1.0, color: '#00FF00' }; // 100% speed
  }

  /**
   * Checks if a coordinate is within a certain radius of a target (Geofencing)
   */
  static isWithinRadius(
    current: Coordinate,
    target: Coordinate,
    radiusMeters: number
  ): boolean {
    const distanceKm = this.getDistance(current, target);
    return distanceKm * 1000 <= radiusMeters;
  }
}
