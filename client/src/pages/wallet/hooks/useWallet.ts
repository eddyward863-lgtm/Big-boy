import { useQuery } from "@tanstack/react-query";
import type { Wallet, Transaction, Bank, SquadStatus } from "../types";

export function useWallet() {
  return useQuery<Wallet>({
    queryKey: ["/api/wallet"],
  });
}

export function useTransactions() {
  return useQuery<Transaction[]>({
    queryKey: ["/api/wallet/transactions"],
  });
}

export function useBanks() {
  return useQuery<Bank[]>({
    queryKey: ["/api/squad/banks"],
  });
}

export function useSquadStatus() {
  return useQuery<SquadStatus>({
    queryKey: ["/api/squad/status"],
  });
}
