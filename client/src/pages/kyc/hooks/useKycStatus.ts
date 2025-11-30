import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import type { KycVerification } from "../types";

export function useKycStatus() {
  const { data: kycStatus, isLoading } = useQuery<KycVerification | null>({
    queryKey: ["/api/kyc/status"],
    retry: false,
  });

  const refreshStatus = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/kyc/status"] });
    queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
  };

  return {
    kycStatus,
    isLoading,
    refreshStatus,
  };
}
