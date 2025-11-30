import { EKSU_LOCATIONS, DEFAULT_MAX_PRICE, MIN_SEARCH_CHARS } from "./constants";
import type { HomeFilters } from "./types";

export function getLocationLabel(value: string): string {
  return EKSU_LOCATIONS.find(loc => loc.value === value)?.label || value;
}

export function countActiveFilters(filters: HomeFilters): number {
  let count = 0;
  if (filters.selectedCategory !== "all") count++;
  if (filters.condition !== "all") count++;
  if (filters.locationFilter !== "all") count++;
  if (filters.priceRange[0] > 0 || filters.priceRange[1] < DEFAULT_MAX_PRICE) count++;
  if (filters.debouncedSearch.length >= MIN_SEARCH_CHARS) count++;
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
