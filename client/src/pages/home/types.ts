import type { Product, Category, SponsoredAd } from "@shared/schema";

export type SortValue = "newest" | "price_low" | "price_high" | "most_popular" | "best_rated";

export interface SortOption {
  value: SortValue;
  label: string;
}

export interface RatingOption {
  value: number;
  label: string;
}

export interface HomeFilters {
  searchQuery: string;
  debouncedSearch: string;
  selectedCategory: string;
  priceRange: [number, number];
  condition: string;
  locationFilter: string;
  isBrokeStudentMode: boolean;
  sortBy: SortValue;
  minRating: number;
  verifiedSellerOnly: boolean;
}

export interface LocationOption {
  value: string;
  label: string;
}

export interface QuickService {
  icon: React.ReactNode;
  label: string;
  href: string;
  color: string;
  bgColor: string;
}

export interface ProductWithSeller extends Product {
  seller?: {
    id: number;
    firstName: string;
    lastName: string;
    username: string;
    avatarUrl?: string | null;
    isVerified?: boolean;
    rating?: number;
  };
}

export interface HomeDataResult {
  categories: Category[] | undefined;
  products: ProductWithSeller[] | undefined;
  sponsoredAds: SponsoredAd[];
  isLoading: boolean;
}

export interface FilterActions {
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  setPriceRange: (range: [number, number]) => void;
  setCondition: (condition: string) => void;
  setLocationFilter: (location: string) => void;
  toggleBrokeStudentMode: () => void;
  setSortBy: (sort: SortValue) => void;
  setMinRating: (rating: number) => void;
  setVerifiedSellerOnly: (verified: boolean) => void;
  clearFilters: () => void;
  handleSearch: () => void;
}

export interface SearchHistoryState {
  searchHistory: string[];
  addToSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
}

export interface FilterPreferences {
  sortBy: SortValue;
  minRating: number;
  verifiedSellerOnly: boolean;
}
