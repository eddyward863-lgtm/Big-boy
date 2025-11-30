import { useQuery } from "@tanstack/react-query";
import type { VtuTransaction } from "../types";

interface TransactionFilters {
  status?: string;
  network?: string;
}

export function useVtuTransactions(filters: TransactionFilters = {}) {
  const { status, network } = filters;
  
  return useQuery<VtuTransaction[]>({
    queryKey: [
      "/api/vtu/transactions", 
      { 
        status: status !== "all" ? status : undefined, 
        network: network !== "all" ? network : undefined 
      }
    ],
  });
}
