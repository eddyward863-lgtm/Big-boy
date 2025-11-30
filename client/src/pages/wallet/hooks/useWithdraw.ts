import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { VerifiedAccount, WithdrawData } from "../types";

export function useVerifyAccount() {
  return useMutation({
    mutationFn: async ({ accountNumber, bankCode }: { accountNumber: string; bankCode: string }) => {
      const response = await fetch(`/api/squad/verify-account?accountNumber=${accountNumber}&bankCode=${bankCode}`, {
        credentials: 'include',
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to verify account");
      }
      return response.json() as Promise<VerifiedAccount>;
    },
  });
}

export function useWithdraw(onSuccess?: () => void) {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: WithdrawData) => {
      const response = await apiRequest("POST", "/api/squad/withdraw", data);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.status === 'manual_review' || data.manualProcessing) {
        toast({
          title: "Withdrawal Accepted",
          description: data.message || "Your withdrawal will be processed manually within 24 hours. You will be notified when complete.",
          duration: 10000,
        });
      } else {
        toast({
          title: "Withdrawal requested",
          description: data.message || "Your withdrawal is being processed.",
        });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/transactions"] });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Withdrawal failed",
        description: error.message || "Unable to process withdrawal",
        variant: "destructive",
      });
    },
  });
}
