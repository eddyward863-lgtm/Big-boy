import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";

export interface TokenWallet {
  id: string;
  userId: string;
  balance: number;
  totalEarned: number;
  totalSpent: number;
  totalGifted: number;
  totalReceived: number;
  createdAt: string;
  updatedAt: string;
}

export interface TokenTransaction {
  id: string;
  walletId: string;
  type: string;
  amount: number;
  balanceAfter: number;
  description: string | null;
  referenceId: string | null;
  relatedUserId: string | null;
  createdAt: string;
}

export interface GiftItem {
  id: string;
  name: string;
  icon: string;
  description: string | null;
  price: number;
  category: string;
  isActive: boolean;
  sortOrder: number;
}

export interface TokenConfig {
  minimumCashout: number;
  conversionRate: number;
  platformFeePercent: number;
  creatorSharePercent: number;
}

export interface CashoutInfo {
  balance: number;
  minimumCashout: number;
  conversionRate: number;
  canCashout: boolean;
  potentialNaira: number;
  previousCashouts: any[];
}

export function useTokenWallet() {
  return useQuery<TokenWallet>({
    queryKey: ["/api/tokens/wallet"],
  });
}

export function useTokenTransactions(limit = 50) {
  return useQuery<TokenTransaction[]>({
    queryKey: ["/api/tokens/transactions", limit],
  });
}

export function useGiftItems(category?: string) {
  return useQuery<GiftItem[]>({
    queryKey: ["/api/tokens/gifts", category],
  });
}

export function useTokenConfig() {
  return useQuery<TokenConfig>({
    queryKey: ["/api/tokens/config"],
  });
}

export function useCashoutInfo() {
  return useQuery<CashoutInfo>({
    queryKey: ["/api/tokens/cashout/info"],
  });
}

export function useDepositTokens() {
  return useMutation({
    mutationFn: async (amount: number) => {
      const res = await apiRequest("POST", "/api/tokens/deposit", { amount });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/wallet"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/transactions"] });
    },
  });
}

export function useSendGift() {
  return useMutation({
    mutationFn: async (data: { recipientId: string; giftItemId: string; message?: string; isAnonymous?: boolean }) => {
      const res = await apiRequest("POST", "/api/tokens/gifts/send", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/wallet"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/transactions"] });
    },
  });
}

export function useRequestCashout() {
  return useMutation({
    mutationFn: async (data: { tokenAmount: number; bankName: string; accountNumber: string; accountName: string }) => {
      const res = await apiRequest("POST", "/api/tokens/cashout/request", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/wallet"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/cashout/info"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/transactions"] });
    },
  });
}

export function useReceivedGifts(limit = 50) {
  return useQuery({
    queryKey: ["/api/tokens/gifts/received", limit],
  });
}

export function useSentGifts(limit = 50) {
  return useQuery({
    queryKey: ["/api/tokens/gifts/sent", limit],
  });
}
