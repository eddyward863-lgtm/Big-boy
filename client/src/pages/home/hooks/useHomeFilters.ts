import { useState, useEffect, useCallback, useMemo } from "react";
import { useLocation, useSearch } from "wouter";
import { 
  DEFAULT_MAX_PRICE, 
  BROKE_STUDENT_MAX_PRICE, 
  SEARCH_DEBOUNCE_MS, 
  MIN_SEARCH_CHARS 
} from "../constants";
import { 
  countActiveFilters, 
  buildSearchParams, 
  getFilterPreferences, 
  saveFilterPreferences,
  getSearchHistory,
  addToSearchHistory as addToHistory,
  clearSearchHistory as clearHistory
} from "../utils";
import { useGeolocation } from "@/hooks/useGeolocation";
import type { HomeFilters, FilterActions, SortValue, SearchHistoryState } from "../types";

export function useHomeFilters(): HomeFilters & FilterActions & SearchHistoryState & { activeFilterCount: number } {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const searchParams = new URLSearchParams(search);

  const savedPrefs = getFilterPreferences();
  const { location: userLocation } = useGeolocation();

  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, DEFAULT_MAX_PRICE]);
  const [condition, setCondition] = useState(searchParams.get("condition") || "all");
  const [locationFilter, setLocationFilter] = useState(searchParams.get("location") || "all");
  const [distanceFilter, setDistanceFilter] = useState(searchParams.get("distance") || "all");
  const [isBrokeStudentMode, setIsBrokeStudentMode] = useState(false);
  
  const [sortBy, setSortByState] = useState<SortValue>(savedPrefs.sortBy);
  const [minRating, setMinRatingState] = useState(savedPrefs.minRating);
  const [verifiedSellerOnly, setVerifiedSellerOnlyState] = useState(savedPrefs.verifiedSellerOnly);
  
  const [searchHistory, setSearchHistory] = useState<string[]>(() => getSearchHistory());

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

  const setSortBy = useCallback((sort: SortValue) => {
    setSortByState(sort);
    saveFilterPreferences({ sortBy: sort });
  }, []);

  const setMinRating = useCallback((rating: number) => {
    setMinRatingState(rating);
    saveFilterPreferences({ minRating: rating });
  }, []);

  const setVerifiedSellerOnly = useCallback((verified: boolean) => {
    setVerifiedSellerOnlyState(verified);
    saveFilterPreferences({ verifiedSellerOnly: verified });
  }, []);

  const addToSearchHistory = useCallback((query: string) => {
    const newHistory = addToHistory(query);
    setSearchHistory(newHistory);
  }, []);

  const clearSearchHistory = useCallback(() => {
    clearHistory();
    setSearchHistory([]);
  }, []);

  const userLatitude = userLocation.latitude;
  const userLongitude = userLocation.longitude;

  const filters: HomeFilters = useMemo(() => ({
    searchQuery,
    debouncedSearch,
    selectedCategory,
    priceRange,
    condition,
    locationFilter,
    distanceFilter,
    isBrokeStudentMode,
    sortBy,
    minRating,
    verifiedSellerOnly,
    userLatitude,
    userLongitude,
  }), [searchQuery, debouncedSearch, selectedCategory, priceRange, condition, locationFilter, distanceFilter, isBrokeStudentMode, sortBy, minRating, verifiedSellerOnly, userLatitude, userLongitude]);

  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  const handleSearch = useCallback(() => {
    if (searchQuery.length >= MIN_SEARCH_CHARS) {
      addToSearchHistory(searchQuery);
    }
    const params = buildSearchParams(filters);
    setLocation(params ? `/?${params}` : "/");
  }, [filters, setLocation, searchQuery, addToSearchHistory]);

  const clearFilters = useCallback(() => {
    setSearchQuery("");
    setDebouncedSearch("");
    setSelectedCategory("all");
    setCondition("all");
    setLocationFilter("all");
    setDistanceFilter("all");
    setPriceRange([0, DEFAULT_MAX_PRICE]);
    setIsBrokeStudentMode(false);
    setSortByState("newest");
    setMinRatingState(0);
    setVerifiedSellerOnlyState(false);
    saveFilterPreferences({ sortBy: "newest", minRating: 0, verifiedSellerOnly: false });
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
    searchHistory,
    setSearchQuery,
    setSelectedCategory,
    setPriceRange: handlePriceRangeChange,
    setCondition,
    setLocationFilter,
    setDistanceFilter,
    toggleBrokeStudentMode,
    setSortBy,
    setMinRating,
    setVerifiedSellerOnly,
    addToSearchHistory,
    clearSearchHistory,
    clearFilters,
    handleSearch,
  };
}
