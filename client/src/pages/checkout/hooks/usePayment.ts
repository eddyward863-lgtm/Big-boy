import { useQuery } from "@tanstack/react-query";
import type { Wallet } from "../types";

export function usePayment() {
  const { data: wallet, isLoading: walletLoading } = useQuery<Wallet>({
    queryKey: ["/api/wallet"],
  });

  const walletBalance = wallet ? parseFloat(wallet.balance as string) : 0;

  return {
    wallet,
    walletBalance,
    walletLoading,
  };
}
