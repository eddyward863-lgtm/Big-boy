import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { PurchaseData } from "../types";

export function usePurchase(subdomain: string) {
  const { toast } = useToast();

  const mutation = useMutation({
    mutationFn: async (data: PurchaseData) => {
      const response = await apiRequest("POST", `/api/store/${subdomain}/purchase`, data);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Purchase Failed",
        description: error.message || "Failed to process purchase",
        variant: "destructive",
      });
    },
  });

  return {
    purchase: mutation.mutate,
    isPending: mutation.isPending,
  };
}
