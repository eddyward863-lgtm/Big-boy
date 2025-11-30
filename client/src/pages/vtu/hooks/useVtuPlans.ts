import { useQuery } from "@tanstack/react-query";
import type { PlansApiResponse, NetworkType } from "../types";

export function useVtuPlans(network: NetworkType, enabled: boolean = true) {
  return useQuery<PlansApiResponse>({
    queryKey: ["/api/vtu/plans", { network }],
    enabled,
  });
}
