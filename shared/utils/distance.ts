/**
 * Shared distance calculation utilities for EKSU Campus Marketplace
 * Used by both frontend and backend for consistent distance calculations
 */

/**
 * EKSU Campus coordinates (main campus center)
 */
export const EKSU_CAMPUS = {
  latitude: 7.7185,
  longitude: 5.2548,
  name: "EKSU Campus",
} as const;

/**
 * Calculate the distance between two geographic coordinates using the Haversine formula
 * @param lat1 - Latitude of point 1 in decimal degrees
 * @param lon1 - Longitude of point 1 in decimal degrees
 * @param lat2 - Latitude of point 2 in decimal degrees
 * @param lon2 - Longitude of point 2 in decimal degrees
 * @returns Distance in kilometers
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  
  const toRad = (deg: number) => deg * (Math.PI / 180);
  
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  return R * c;
}

/**
 * Format distance for display
 * - < 1km: shows meters (e.g., "500m")
 * - 1-10km: shows 1 decimal (e.g., "2.3km")
 * - > 10km: shows whole km (e.g., "15km")
 * @param distanceInKm - Distance in kilometers
 * @returns Formatted string
 */
export function formatDistance(distanceInKm: number): string {
  if (distanceInKm < 0.1) {
    const meters = Math.round(distanceInKm * 1000);
    return meters < 50 ? "< 50m" : `${meters}m`;
  } else if (distanceInKm < 1) {
    const meters = Math.round(distanceInKm * 1000);
    return `${meters}m`;
  } else if (distanceInKm < 10) {
    return `${distanceInKm.toFixed(1)}km`;
  } else {
    return `${Math.round(distanceInKm)}km`;
  }
}

/**
 * Format distance with "away" suffix for display
 * @param distanceInKm - Distance in kilometers
 * @returns Formatted string (e.g., "2.3km away")
 */
export function formatDistanceAway(distanceInKm: number): string {
  return `${formatDistance(distanceInKm)} away`;
}

/**
 * Calculate distance between two coordinates with null safety
 * @returns Distance in kilometers or null if coordinates are invalid
 */
export function getDistanceInKm(
  lat1: number | string | null | undefined,
  lon1: number | string | null | undefined,
  lat2: number | string | null | undefined,
  lon2: number | string | null | undefined
): number | null {
  const parsedLat1 = typeof lat1 === 'string' ? parseFloat(lat1) : lat1;
  const parsedLon1 = typeof lon1 === 'string' ? parseFloat(lon1) : lon1;
  const parsedLat2 = typeof lat2 === 'string' ? parseFloat(lat2) : lat2;
  const parsedLon2 = typeof lon2 === 'string' ? parseFloat(lon2) : lon2;

  if (
    parsedLat1 == null || isNaN(parsedLat1) ||
    parsedLon1 == null || isNaN(parsedLon1) ||
    parsedLat2 == null || isNaN(parsedLat2) ||
    parsedLon2 == null || isNaN(parsedLon2)
  ) {
    return null;
  }

  return calculateHaversineDistance(parsedLat1, parsedLon1, parsedLat2, parsedLon2);
}

/**
 * Check if a location is within a specified radius of campus
 * @param distanceInKm - Distance from campus in kilometers
 * @param radiusKm - Radius threshold in kilometers (default: 2km)
 * @returns true if within radius
 */
export function isNearCampus(distanceInKm: number, radiusKm: number = 2): boolean {
  return distanceInKm <= radiusKm;
}

/**
 * Check if coordinates are within a specified radius of a point
 * @param targetLat - Target point latitude
 * @param targetLon - Target point longitude
 * @param centerLat - Center point latitude
 * @param centerLon - Center point longitude
 * @param radiusKm - Radius in kilometers
 * @returns true if within radius
 */
export function isWithinRadius(
  targetLat: number,
  targetLon: number,
  centerLat: number,
  centerLon: number,
  radiusKm: number
): boolean {
  const distance = calculateHaversineDistance(targetLat, targetLon, centerLat, centerLon);
  return distance <= radiusKm;
}

/**
 * Distance filter options in kilometers
 */
export const DISTANCE_FILTER_OPTIONS = [
  { value: "all", label: "Any Distance", km: Infinity },
  { value: "1", label: "Within 1km", km: 1 },
  { value: "2", label: "Within 2km", km: 2 },
  { value: "5", label: "Within 5km", km: 5 },
  { value: "10", label: "Within 10km", km: 10 },
] as const;

export type DistanceFilterValue = typeof DISTANCE_FILTER_OPTIONS[number]["value"];

/**
 * Location privacy levels
 */
export type LocationPrivacy = 'exact' | 'area' | 'hidden';

/**
 * Get display location based on privacy level
 * @param latitude - User's latitude
 * @param longitude - User's longitude
 * @param locationName - User's location name (e.g., "EKSU Campus")
 * @param privacy - Privacy level
 * @returns Object with location data appropriate for the privacy level
 */
export function getLocationForPrivacy(
  latitude: number | string | null,
  longitude: number | string | null,
  locationName: string | null,
  privacy: LocationPrivacy
): {
  latitude: number | null;
  longitude: number | null;
  locationName: string | null;
  canShowDistance: boolean;
} {
  if (privacy === 'hidden') {
    return {
      latitude: null,
      longitude: null,
      locationName: null,
      canShowDistance: false,
    };
  }

  if (privacy === 'area') {
    return {
      latitude: null,
      longitude: null,
      locationName: locationName,
      canShowDistance: false,
    };
  }

  // 'exact' - show everything
  const parsedLat = typeof latitude === 'string' ? parseFloat(latitude) : latitude;
  const parsedLon = typeof longitude === 'string' ? parseFloat(longitude) : longitude;

  return {
    latitude: parsedLat,
    longitude: parsedLon,
    locationName: locationName,
    canShowDistance: true,
  };
}
