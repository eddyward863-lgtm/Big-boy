import { useQuery } from "@tanstack/react-query";
import type { ResellerStats, ResellerTransaction, ResellerCustomer } from "../types";

export function useResellerStats() {
  const { data: stats, isLoading: statsLoading } = useQuery<ResellerStats>({
    queryKey: ["/api/reseller/stats"],
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery<ResellerTransaction[]>({
    queryKey: ["/api/reseller/transactions"],
  });

  const { data: customers, isLoading: customersLoading } = useQuery<ResellerCustomer[]>({
    queryKey: ["/api/reseller/customers"],
  });

  return {
    stats,
    statsLoading,
    transactions,
    transactionsLoading,
    customers,
    customersLoading,
  };
}
