import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import type { PlansResponse, DataPlan } from "../types";

export function useStorePlans(subdomain: string, hasStoreConfig: boolean) {
  const { data, isLoading } = useQuery<PlansResponse>({
    queryKey: ["/api/store", subdomain, "plans"],
    enabled: !!subdomain && subdomain.length >= 3 && hasStoreConfig,
  });

  const networks = useMemo(() => {
    if (!data?.plans) return [];
    return Array.from(new Set(data.plans.map(p => p.network)));
  }, [data?.plans]);

  const filterPlansByNetwork = (selectedNetwork: string): DataPlan[] => {
    if (!data?.plans) return [];
    if (selectedNetwork === "all") return data.plans;
    return data.plans.filter(plan => plan.network === selectedNetwork);
  };

  return {
    plansData: data,
    plans: data?.plans || [],
    networks,
    isLoading,
    filterPlansByNetwork,
  };
}
