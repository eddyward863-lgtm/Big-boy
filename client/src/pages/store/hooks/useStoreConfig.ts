import { useQuery } from "@tanstack/react-query";
import type { StoreConfig } from "../types";

export function useStoreConfig(subdomain: string) {
  const { data, isLoading, error } = useQuery<StoreConfig>({
    queryKey: ["/api/store", subdomain],
    enabled: !!subdomain && subdomain.length >= 3,
  });

  return {
    storeConfig: data,
    isLoading,
    error,
    isValidSubdomain: !!subdomain && subdomain.length >= 3,
  };
}
