import { useState, useCallback } from "react";
import { DEFAULT_FILTERS } from "../constants";
import type { HostelFilters } from "../types";

export function useHostelFilters() {
  const [filters, setFilters] = useState<HostelFilters>({
    location: DEFAULT_FILTERS.location,
    bedrooms: DEFAULT_FILTERS.bedrooms,
    priceRange: [...DEFAULT_FILTERS.priceRange],
  });
  const [searchQuery, setSearchQuery] = useState("");

  const handleFilterChange = useCallback((key: string, value: string | number[]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      location: DEFAULT_FILTERS.location,
      bedrooms: DEFAULT_FILTERS.bedrooms,
      priceRange: [...DEFAULT_FILTERS.priceRange],
    });
    setSearchQuery("");
  }, []);

  const hasActiveFilters = 
    filters.location !== "all" || 
    filters.bedrooms !== "all" || 
    filters.priceRange[0] !== DEFAULT_FILTERS.priceRange[0] || 
    filters.priceRange[1] !== DEFAULT_FILTERS.priceRange[1] ||
    searchQuery.trim() !== "";

  return {
    filters,
    searchQuery,
    setSearchQuery,
    handleFilterChange,
    resetFilters,
    hasActiveFilters,
  };
}
