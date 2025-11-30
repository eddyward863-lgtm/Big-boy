import { useQuery } from "@tanstack/react-query";
import type { ResellerSite, Wallet, User } from "../types";

export function useResellerData() {
  const { data: site, isLoading: siteLoading } = useQuery<ResellerSite>({
    queryKey: ["/api/reseller"],
  });

  const { data: wallet, isLoading: walletLoading } = useQuery<Wallet>({
    queryKey: ["/api/wallet"],
  });

  const { data: currentUser } = useQuery<User>({
    queryKey: ["/api/auth/me"],
  });

  const isAdmin = currentUser?.role === "admin";
  const isLoading = siteLoading || walletLoading;
  const hasResellerSite = !!site && site.status === "active";

  return {
    site,
    wallet,
    currentUser,
    isAdmin,
    isLoading,
    hasResellerSite,
  };
}
