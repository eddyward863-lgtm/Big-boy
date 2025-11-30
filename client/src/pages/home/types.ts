import type { Product, Category, SponsoredAd } from "@shared/schema";

export interface HomeFilters {
  searchQuery: string;
  debouncedSearch: string;
  selectedCategory: string;
  priceRange: [number, number];
  condition: string;
  locationFilter: string;
  isBrokeStudentMode: boolean;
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
  clearFilters: () => void;
  handleSearch: () => void;
}
