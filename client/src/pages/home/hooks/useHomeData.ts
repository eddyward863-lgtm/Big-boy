import { useQuery } from "@tanstack/react-query";
import { MIN_SEARCH_CHARS, TRENDING_SEARCHES } from "../constants";
import type { Category, SponsoredAd, TrendingSearch } from "@shared/schema";
import type { ProductWithSeller, HomeDataResult } from "../types";

interface UseHomeDataParams {
  debouncedSearch: string;
  selectedCategory: string;
  condition: string;
  locationFilter: string;
}

interface ExtendedHomeDataResult extends HomeDataResult {
  trendingSearches: string[];
  isCategoriesLoading: boolean;
}

export function useHomeData({
  debouncedSearch,
  selectedCategory,
  condition,
  locationFilter,
}: UseHomeDataParams): ExtendedHomeDataResult {
  const { data: categories, isLoading: isCategoriesLoading } = useQuery<Category[]>({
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

  const { data: trendingSearchesData } = useQuery<TrendingSearch[]>({
    queryKey: ["/api/trending-searches"],
    staleTime: 60000,
  });

  const trendingSearches = trendingSearchesData 
    ? trendingSearchesData.map(ts => ts.query)
    : TRENDING_SEARCHES;

  return {
    categories,
    products,
    sponsoredAds,
    isLoading,
    isCategoriesLoading,
    trendingSearches,
  };
}
