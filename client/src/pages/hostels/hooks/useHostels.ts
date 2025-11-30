import { useQuery } from "@tanstack/react-query";
import type { Hostel } from "@shared/schema";
import type { HostelFilters } from "../types";

interface UseHostelsParams {
  searchQuery?: string;
  filters: HostelFilters;
  enabled?: boolean;
}

export function useHostels({ searchQuery, filters, enabled = true }: UseHostelsParams) {
  return useQuery<Hostel[]>({
    queryKey: ["/api/hostels", { 
      search: searchQuery,
      location: filters.location !== "all" ? filters.location : undefined,
      bedrooms: filters.bedrooms !== "all" ? filters.bedrooms : undefined,
      minPrice: filters.priceRange[0] > 0 ? filters.priceRange[0] : undefined,
      maxPrice: filters.priceRange[1] < 500000 ? filters.priceRange[1] : undefined,
    }],
    enabled,
  });
}

export function useMyHostels(userId: number | undefined, enabled: boolean = true) {
  return useQuery<Hostel[]>({
    queryKey: ["/api/hostels/my-listings"],
    enabled: !!userId && enabled,
  });
}

export function filterHostelsByPrice(hostels: Hostel[] | undefined, priceRange: number[]): Hostel[] {
  if (!hostels) return [];
  return hostels.filter(hostel => {
    const price = parseFloat(hostel.price || "0");
    return price >= priceRange[0] && price <= priceRange[1];
  });
}
