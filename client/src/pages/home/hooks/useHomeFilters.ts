import { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation, useSearch } from "wouter";
import { 
  DEFAULT_MAX_PRICE, 
  BROKE_STUDENT_MAX_PRICE, 
  SEARCH_DEBOUNCE_MS, 
  MIN_SEARCH_CHARS 
} from "../constants";
import { countActiveFilters, buildSearchParams } from "../utils";
import type { HomeFilters, FilterActions } from "../types";

export function useHomeFilters(): HomeFilters & FilterActions & { activeFilterCount: number } {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const searchParams = new URLSearchParams(search);

  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, DEFAULT_MAX_PRICE]);
  const [condition, setCondition] = useState(searchParams.get("condition") || "all");
  const [locationFilter, setLocationFilter] = useState(searchParams.get("location") || "all");
  const [isBrokeStudentMode, setIsBrokeStudentMode] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.length >= MIN_SEARCH_CHARS || searchQuery.length === 0) {
        setDebouncedSearch(searchQuery);
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const toggleBrokeStudentMode = useCallback(() => {
    if (isBrokeStudentMode) {
      setPriceRange([0, DEFAULT_MAX_PRICE]);
      setIsBrokeStudentMode(false);
    } else {
      setPriceRange([0, BROKE_STUDENT_MAX_PRICE]);
      setIsBrokeStudentMode(true);
    }
  }, [isBrokeStudentMode]);

  const filters: HomeFilters = useMemo(() => ({
    searchQuery,
    debouncedSearch,
    selectedCategory,
    priceRange,
    condition,
    locationFilter,
    isBrokeStudentMode,
  }), [searchQuery, debouncedSearch, selectedCategory, priceRange, condition, locationFilter, isBrokeStudentMode]);

  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  const handleSearch = useCallback(() => {
    const params = buildSearchParams(filters);
    setLocation(params ? `/?${params}` : "/");
  }, [filters, setLocation]);

  const clearFilters = useCallback(() => {
    setSearchQuery("");
    setDebouncedSearch("");
    setSelectedCategory("all");
    setCondition("all");
    setLocationFilter("all");
    setPriceRange([0, DEFAULT_MAX_PRICE]);
    setIsBrokeStudentMode(false);
    setLocation("/");
  }, [setLocation]);

  const handlePriceRangeChange = useCallback((range: [number, number]) => {
    setPriceRange(range);
    if (range[1] !== BROKE_STUDENT_MAX_PRICE) {
      setIsBrokeStudentMode(false);
    }
  }, []);

  return {
    ...filters,
    activeFilterCount,
    setSearchQuery,
    setSelectedCategory,
    setPriceRange: handlePriceRangeChange,
    setCondition,
    setLocationFilter,
    toggleBrokeStudentMode,
    clearFilters,
    handleSearch,
  };
}
