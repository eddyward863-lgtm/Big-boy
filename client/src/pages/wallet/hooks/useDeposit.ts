import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export function useDeposit() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (amount: string) => {
      const response = await apiRequest("POST", "/api/squad/initialize", { 
        amount,
        purpose: "wallet_deposit",
        paymentDescription: `Wallet deposit of ₦${parseFloat(amount).toLocaleString()}`,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        toast({
          title: "Deposit initiated",
          description: "Redirecting to payment gateway...",
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Deposit failed",
        description: error.message || "Unable to process deposit",
        variant: "destructive",
      });
    },
  });
}
