import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { NetworkType, BulkResult } from "../types";

interface PurchaseDataParams {
  planId: string;
  phoneNumber: string;
}

interface PurchaseAirtimeParams {
  phoneNumber: string;
  amount: number;
  network: NetworkType;
}

interface BulkPurchaseParams {
  serviceType: "data" | "airtime";
  network: NetworkType;
  phoneNumbers: string[];
  planId?: string;
  amount?: number;
}

export function useDataPurchase() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: PurchaseDataParams) => {
      const response = await apiRequest("POST", "/api/vtu/purchase", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Purchase Successful",
        description: "Data has been sent to the phone number.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      queryClient.invalidateQueries({ queryKey: ["/api/vtu/transactions"] });
    },
    onError: (error: any) => {
      toast({
        title: "Purchase Failed",
        description: error.message || "Unable to complete the purchase. Please try again.",
        variant: "destructive",
      });
    },
  });
}

export function useAirtimePurchase() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: PurchaseAirtimeParams) => {
      const response = await apiRequest("POST", "/api/vtu/airtime", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Airtime Purchase Successful",
        description: "Airtime has been sent to the phone number.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      queryClient.invalidateQueries({ queryKey: ["/api/vtu/transactions"] });
    },
    onError: (error: any) => {
      toast({
        title: "Airtime Purchase Failed",
        description: error.message || "Unable to complete the purchase. Please try again.",
        variant: "destructive",
      });
    },
  });
}

export function useBulkPurchase() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: BulkPurchaseParams): Promise<BulkResult[]> => {
      const response = await apiRequest("POST", "/api/vtu/bulk-purchase", data);
      return response.json();
    },
    onSuccess: (results: BulkResult[]) => {
      const successCount = results.filter(r => r.status === "success").length;
      const failCount = results.filter(r => r.status === "failed").length;
      
      toast({
        title: "Bulk Purchase Complete",
        description: `${successCount} successful, ${failCount} failed`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      queryClient.invalidateQueries({ queryKey: ["/api/vtu/transactions"] });
    },
    onError: (error: any) => {
      toast({
        title: "Bulk Purchase Failed",
        description: error.message || "Unable to process bulk purchase.",
        variant: "destructive",
      });
    },
  });
}
