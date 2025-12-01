import { EKSU_LOCATIONS, DEFAULT_MAX_PRICE, MIN_SEARCH_CHARS, STORAGE_KEYS, MAX_SEARCH_HISTORY } from "./constants";
import type { HomeFilters, FilterPreferences, SortValue, ProductWithSeller } from "./types";
import { getDistanceInKm } from "@/lib/distance";

export function getLocationLabel(value: string): string {
  return EKSU_LOCATIONS.find(loc => loc.value === value)?.label || value;
}

export function countActiveFilters(filters: HomeFilters): number {
  let count = 0;
  if (filters.selectedCategory !== "all") count++;
  if (filters.condition !== "all") count++;
  if (filters.locationFilter !== "all") count++;
  if (filters.distanceFilter !== "all") count++;
  if (filters.priceRange[0] > 0 || filters.priceRange[1] < DEFAULT_MAX_PRICE) count++;
  if (filters.debouncedSearch.length >= MIN_SEARCH_CHARS) count++;
  if (filters.minRating > 0) count++;
  if (filters.verifiedSellerOnly) count++;
  if (filters.sortBy !== "newest") count++;
  return count;
}

export function formatConditionLabel(condition: string): string {
  return condition.replace("_", " ");
}

export function buildSearchParams(filters: HomeFilters): string {
  const params = new URLSearchParams();
  if (filters.searchQuery) params.set("search", filters.searchQuery);
  if (filters.selectedCategory && filters.selectedCategory !== "all") {
    params.set("category", filters.selectedCategory);
  }
  if (filters.condition && filters.condition !== "all") {
    params.set("condition", filters.condition);
  }
  if (filters.locationFilter && filters.locationFilter !== "all") {
    params.set("location", filters.locationFilter);
  }
  return params.toString();
}

export function filterProductsByPrice<T extends { price: string | number }>(
  products: T[] | undefined,
  priceRange: [number, number]
): T[] {
  if (!products) return [];
  return products.filter((p) => {
    const price = parseFloat(p.price as string);
    return price >= priceRange[0] && price <= priceRange[1];
  });
}

export function getSearchHistory(): string[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function addToSearchHistory(query: string): string[] {
  const trimmedQuery = query.trim();
  if (trimmedQuery.length < MIN_SEARCH_CHARS) return getSearchHistory();
  
  try {
    const history = getSearchHistory();
    const filtered = history.filter(h => h.toLowerCase() !== trimmedQuery.toLowerCase());
    const newHistory = [trimmedQuery, ...filtered].slice(0, MAX_SEARCH_HISTORY);
    localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(newHistory));
    return newHistory;
  } catch {
    return [];
  }
}

export function clearSearchHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.SEARCH_HISTORY);
  } catch {
    // Silent fail for localStorage errors
  }
}

export function getFilterPreferences(): FilterPreferences {
  const defaultPrefs: FilterPreferences = {
    sortBy: "newest",
    minRating: 0,
    verifiedSellerOnly: false,
  };
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.FILTER_PREFERENCES);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...defaultPrefs, ...parsed };
    }
    return defaultPrefs;
  } catch {
    return defaultPrefs;
  }
}

export function saveFilterPreferences(prefs: Partial<FilterPreferences>): void {
  try {
    const current = getFilterPreferences();
    const updated = { ...current, ...prefs };
    localStorage.setItem(STORAGE_KEYS.FILTER_PREFERENCES, JSON.stringify(updated));
  } catch {
    // Silent fail for localStorage errors
  }
}

export function sortProducts(
  products: ProductWithSeller[], 
  sortBy: SortValue,
  userLat?: number | null,
  userLng?: number | null
): ProductWithSeller[] {
  const sorted = [...products];
  
  switch (sortBy) {
    case "price_low":
      return sorted.sort((a, b) => parseFloat(a.price as string) - parseFloat(b.price as string));
    case "price_high":
      return sorted.sort((a, b) => parseFloat(b.price as string) - parseFloat(a.price as string));
    case "newest":
      return sorted.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
    case "most_popular":
      return sorted.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
    case "best_rated":
      return sorted.sort((a, b) => (b.seller?.rating || 0) - (a.seller?.rating || 0));
    case "nearest":
      if (userLat == null || userLng == null) {
        return sorted;
      }
      return sorted.sort((a, b) => {
        const distA = getProductDistance(a, userLat, userLng);
        const distB = getProductDistance(b, userLat, userLng);
        if (distA === null && distB === null) return 0;
        if (distA === null) return 1;
        if (distB === null) return -1;
        return distA - distB;
      });
    default:
      return sorted;
  }
}

function getProductDistance(
  product: ProductWithSeller,
  userLat: number,
  userLng: number
): number | null {
  const sellerLat = product.sellerSettings?.latitude;
  const sellerLng = product.sellerSettings?.longitude;
  
  if (!sellerLat || !sellerLng || !product.sellerSettings?.locationVisible) {
    return null;
  }
  
  return getDistanceInKm(userLat, userLng, sellerLat, sellerLng);
}

export function filterByDistance(
  products: ProductWithSeller[],
  distanceFilter: string,
  userLat: number | null,
  userLng: number | null
): ProductWithSeller[] {
  if (distanceFilter === "all" || userLat == null || userLng == null) {
    return products;
  }
  
  const maxDistance = parseFloat(distanceFilter);
  if (isNaN(maxDistance)) {
    return products;
  }
  
  return products.filter((product) => {
    const distance = getProductDistance(product, userLat, userLng);
    if (distance === null) {
      return false;
    }
    return distance <= maxDistance;
  });
}

export function filterByRating(products: ProductWithSeller[], minRating: number): ProductWithSeller[] {
  if (minRating === 0) return products;
  return products.filter(p => (p.seller?.rating || 0) >= minRating);
}

export function filterByVerifiedSeller(products: ProductWithSeller[], verifiedOnly: boolean): ProductWithSeller[] {
  if (!verifiedOnly) return products;
  return products.filter(p => p.seller?.isVerified === true);
}
