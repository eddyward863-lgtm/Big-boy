import { useQuery } from "@tanstack/react-query";
import { MIN_SEARCH_CHARS } from "../constants";
import type { Category, SponsoredAd } from "@shared/schema";
import type { ProductWithSeller, HomeDataResult } from "../types";

interface UseHomeDataParams {
  debouncedSearch: string;
  selectedCategory: string;
  condition: string;
  locationFilter: string;
}

export function useHomeData({
  debouncedSearch,
  selectedCategory,
  condition,
  locationFilter,
}: UseHomeDataParams): HomeDataResult {
  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: products, isLoading } = useQuery<ProductWithSeller[]>({
    queryKey: ["/api/products", { 
      search: debouncedSearch.length >= MIN_SEARCH_CHARS ? debouncedSearch : undefined, 
      category: selectedCategory !== "all" ? selectedCategory : undefined, 
      condition: condition !== "all" ? condition : undefined, 
      location: locationFilter !== "all" ? locationFilter : undefined 
    }],
  });

  const { data: sponsoredAds = [] } = useQuery<SponsoredAd[]>({
    queryKey: ["/api/ads/active", { type: "marketplace" }],
  });

  return {
    categories,
    products,
    sponsoredAds,
    isLoading,
  };
}
