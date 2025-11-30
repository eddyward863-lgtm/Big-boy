import { useQuery } from "@tanstack/react-query";
import type { ProductWithAnalytics } from "../types";

export function useMyAds() {
  const { data: products, isLoading, error, refetch } = useQuery<ProductWithAnalytics[]>({
    queryKey: ["/api/seller/products"],
  });

  return {
    products: products || [],
    isLoading,
    error,
    refetch,
  };
}
