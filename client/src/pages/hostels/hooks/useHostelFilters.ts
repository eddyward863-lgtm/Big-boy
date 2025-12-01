import { useState, useCallback, useMemo } from "react";
import { DEFAULT_FILTERS } from "../constants";
import type { HostelFilters } from "../types";
import type { Hostel } from "@shared/schema";

export function useHostelFilters() {
  const [filters, setFilters] = useState<HostelFilters>({
    location: DEFAULT_FILTERS.location,
    bedrooms: DEFAULT_FILTERS.bedrooms,
    roomType: DEFAULT_FILTERS.roomType,
    priceRange: [...DEFAULT_FILTERS.priceRange],
    maxDistance: DEFAULT_FILTERS.maxDistance,
    selectedAmenities: [...DEFAULT_FILTERS.selectedAmenities],
    verifiedOnly: DEFAULT_FILTERS.verifiedOnly,
  });
  const [searchQuery, setSearchQuery] = useState("");

  const handleFilterChange = useCallback((key: string, value: string | number | number[] | string[] | boolean) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const toggleAmenity = useCallback((amenity: string) => {
    setFilters(prev => ({
      ...prev,
      selectedAmenities: prev.selectedAmenities.includes(amenity)
        ? prev.selectedAmenities.filter(a => a !== amenity)
        : [...prev.selectedAmenities, amenity]
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      location: DEFAULT_FILTERS.location,
      bedrooms: DEFAULT_FILTERS.bedrooms,
      roomType: DEFAULT_FILTERS.roomType,
      priceRange: [...DEFAULT_FILTERS.priceRange],
      maxDistance: DEFAULT_FILTERS.maxDistance,
      selectedAmenities: [...DEFAULT_FILTERS.selectedAmenities],
      verifiedOnly: DEFAULT_FILTERS.verifiedOnly,
    });
    setSearchQuery("");
  }, []);

  const hasActiveFilters = useMemo(() => 
    filters.location !== "all" || 
    filters.bedrooms !== "all" || 
    filters.roomType !== "all" ||
    filters.priceRange[0] !== DEFAULT_FILTERS.priceRange[0] || 
    filters.priceRange[1] !== DEFAULT_FILTERS.priceRange[1] ||
    filters.maxDistance !== DEFAULT_FILTERS.maxDistance ||
    filters.selectedAmenities.length > 0 ||
    filters.verifiedOnly ||
    searchQuery.trim() !== "",
  [filters, searchQuery]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.location !== "all") count++;
    if (filters.bedrooms !== "all") count++;
    if (filters.roomType !== "all") count++;
    if (filters.priceRange[0] !== DEFAULT_FILTERS.priceRange[0] || 
        filters.priceRange[1] !== DEFAULT_FILTERS.priceRange[1]) count++;
    if (filters.maxDistance !== DEFAULT_FILTERS.maxDistance) count++;
    if (filters.selectedAmenities.length > 0) count += filters.selectedAmenities.length;
    if (filters.verifiedOnly) count++;
    return count;
  }, [filters]);

  return {
    filters,
    searchQuery,
    setSearchQuery,
    handleFilterChange,
    toggleAmenity,
    resetFilters,
    hasActiveFilters,
    activeFiltersCount,
  };
}

export function filterHostels(hostels: Hostel[] | undefined, filters: HostelFilters): Hostel[] {
  if (!hostels) return [];
  
  return hostels.filter(hostel => {
    const price = parseFloat(hostel.price || "0");
    if (price < filters.priceRange[0] || price > filters.priceRange[1]) {
      return false;
    }

    if (filters.maxDistance < 10) {
      const distance = hostel.distanceFromCampus ? parseFloat(hostel.distanceFromCampus) : null;
      if (distance === null || distance > filters.maxDistance) {
        return false;
      }
    }

    if (filters.roomType !== "all") {
      if (hostel.type !== filters.roomType) {
        return false;
      }
    }

    if (filters.selectedAmenities.length > 0) {
      const hostelAmenities = hostel.amenities || [];
      const hasAllAmenities = filters.selectedAmenities.every(
        amenity => hostelAmenities.includes(amenity)
      );
      if (!hasAllAmenities) {
        return false;
      }
    }

    if (filters.verifiedOnly && !hostel.isVerified) {
      return false;
    }

    return true;
  });
}
