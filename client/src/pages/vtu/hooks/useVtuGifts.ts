import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { GiftData, NetworkType } from "../types";

interface SendGiftParams {
  recipientPhone: string;
  planId: string;
  network: NetworkType;
  message?: string;
}

export function useSentGifts(enabled: boolean = true) {
  return useQuery<GiftData[]>({
    queryKey: ["/api/vtu/gift-data", { type: "sent" }],
    enabled,
  });
}

export function useReceivedGifts(enabled: boolean = true) {
  return useQuery<GiftData[]>({
    queryKey: ["/api/vtu/gift-data", { type: "received" }],
    enabled,
  });
}

export function useSendGift() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: SendGiftParams) => {
      const response = await apiRequest("POST", "/api/vtu/gift-data", data);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Gift Sent", description: "Your data gift has been sent successfully!" });
      queryClient.invalidateQueries({ queryKey: ["/api/vtu/gift-data"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to send gift", variant: "destructive" });
    },
  });
}

export function useClaimGift() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (code: string) => {
      const response = await apiRequest("POST", `/api/vtu/gift-data/${code}/claim`);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Gift Claimed", description: "Data has been added to your phone!" });
      queryClient.invalidateQueries({ queryKey: ["/api/vtu/gift-data"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to claim gift", variant: "destructive" });
    },
  });
}
