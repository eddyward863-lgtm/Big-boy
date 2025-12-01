const EARTH_RADIUS_KM = 6371;

const EKSU_CAMPUS = {
  center: {
    latitude: 7.7169,
    longitude: 5.2592,
  },
  radiusKm: 3,
};

export function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function getDistanceLabel(distanceKm: number): string {
  if (distanceKm < 0.1) {
    return "Very close";
  }
  if (distanceKm < 1) {
    const meters = Math.round(distanceKm * 1000);
    return `${meters}m away`;
  }
  if (distanceKm < 10) {
    return `${distanceKm.toFixed(1)}km away`;
  }
  return `${Math.round(distanceKm)}km away`;
}

export function isWithinCampus(lat: number, lon: number): boolean {
  const distance = calculateHaversineDistance(
    EKSU_CAMPUS.center.latitude,
    EKSU_CAMPUS.center.longitude,
    lat,
    lon
  );
  return distance <= EKSU_CAMPUS.radiusKm;
}

export function getCampusCenter(): { latitude: number; longitude: number } {
  return { ...EKSU_CAMPUS.center };
}

export function getCampusRadiusKm(): number {
  return EKSU_CAMPUS.radiusKm;
}

export function sortByDistance<T>(
  items: T[],
  userLat: number,
  userLon: number,
  getLatFn: (item: T) => number | string | null | undefined,
  getLonFn: (item: T) => number | string | null | undefined
): Array<T & { distanceKm: number; distanceLabel: string }> {
  return items
    .map((item) => {
      const lat = getLatFn(item);
      const lon = getLonFn(item);

      if (lat == null || lon == null) {
        return {
          ...item,
          distanceKm: Infinity,
          distanceLabel: "Location unknown",
        };
      }

      const latNum = typeof lat === "string" ? parseFloat(lat) : lat;
      const lonNum = typeof lon === "string" ? parseFloat(lon) : lon;

      if (isNaN(latNum) || isNaN(lonNum)) {
        return {
          ...item,
          distanceKm: Infinity,
          distanceLabel: "Location unknown",
        };
      }

      const distanceKm = calculateHaversineDistance(
        userLat,
        userLon,
        latNum,
        lonNum
      );
      return {
        ...item,
        distanceKm,
        distanceLabel: getDistanceLabel(distanceKm),
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

export function filterByRadius<T>(
  items: T[],
  userLat: number,
  userLon: number,
  radiusKm: number,
  getLatFn: (item: T) => number | string | null | undefined,
  getLonFn: (item: T) => number | string | null | undefined
): Array<T & { distanceKm: number; distanceLabel: string }> {
  const sortedItems = sortByDistance(items, userLat, userLon, getLatFn, getLonFn);
  return sortedItems.filter((item) => item.distanceKm <= radiusKm);
}

export function getApproximateLocation(
  lat: number,
  lon: number
): { latitude: number; longitude: number } {
  const precision = 2;
  return {
    latitude: parseFloat(lat.toFixed(precision)),
    longitude: parseFloat(lon.toFixed(precision)),
  };
}

export function isValidCoordinate(lat: number, lon: number): boolean {
  return (
    !isNaN(lat) &&
    !isNaN(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
}

export function formatCoordinates(lat: number, lon: number): string {
  const latDir = lat >= 0 ? "N" : "S";
  const lonDir = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lon).toFixed(4)}°${lonDir}`;
}

export function calculateBoundingBox(
  lat: number,
  lon: number,
  radiusKm: number
): { minLat: number; maxLat: number; minLon: number; maxLon: number } {
  const latDelta = radiusKm / 111.32;
  const lonDelta = radiusKm / (111.32 * Math.cos(toRadians(lat)));

  return {
    minLat: lat - latDelta,
    maxLat: lat + latDelta,
    minLon: lon - lonDelta,
    maxLon: lon + lonDelta,
  };
}
