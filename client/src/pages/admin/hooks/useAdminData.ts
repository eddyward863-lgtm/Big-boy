import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { User, Product, Announcement, PlatformSetting } from "@shared/schema";
import type { 
  KycVerificationWithUser, 
  TableMetrics, 
  ActivityMetrics, 
  PerformanceMetrics 
} from "../types";

export function useUsers() {
  return useQuery<User[]>({
    queryKey: ["/api/admin/users"],
  });
}

export function useProducts() {
  return useQuery<Product[]>({
    queryKey: ["/api/admin/products"],
  });
}

export function useAnnouncements() {
  return useQuery<Announcement[]>({
    queryKey: ["/api/admin/announcements"],
  });
}

export function usePendingKyc() {
  return useQuery<KycVerificationWithUser[]>({
    queryKey: ["/api/kyc/admin/pending"],
  });
}

export function usePlatformSettings() {
  return useQuery<PlatformSetting[]>({
    queryKey: ["/api/admin/platform-settings"],
  });
}

export function useTableMetrics() {
  return useQuery<TableMetrics>({
    queryKey: ["/api/admin/metrics/tables"],
    refetchInterval: 30000,
  });
}

export function useActivityMetrics() {
  return useQuery<ActivityMetrics>({
    queryKey: ["/api/admin/metrics/activity"],
    refetchInterval: 30000,
  });
}

export function usePerformanceMetrics() {
  return useQuery<PerformanceMetrics>({
    queryKey: ["/api/admin/metrics/performance"],
    refetchInterval: 30000,
  });
}

export function useVerifyUser() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (userId: string) => {
      return await apiRequest("PUT", `/api/admin/users/${userId}/verify`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({
        title: "Success",
        description: "User verified successfully",
      });
    },
  });
}

export function useBanUser() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (userId: string) => {
      return await apiRequest("PUT", `/api/admin/users/${userId}/ban`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({
        title: "Success",
        description: "User banned successfully",
      });
    },
  });
}

export function useApproveProduct() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (productId: string) => {
      return await apiRequest("PUT", `/api/admin/products/${productId}/approve`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      toast({
        title: "Success",
        description: "Product approved successfully",
      });
    },
  });
}

export function useReviewKyc() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: { 
      kycId: string; 
      action: "approve" | "reject"; 
      notes?: string; 
      rejectionReason?: string 
    }) => {
      return await apiRequest("POST", "/api/kyc/admin/review", data);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/kyc/admin/pending"] });
      toast({
        title: "Success",
        description: variables.action === "approve" 
          ? "KYC verification approved successfully" 
          : "KYC verification rejected",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to process KYC review",
        variant: "destructive",
      });
    },
  });
}

export function useUpdatePlatformSetting() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      return await apiRequest("PATCH", `/api/admin/platform-settings/${key}`, { value });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/platform-settings"] });
      toast({
        title: "Success",
        description: "Setting updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update setting",
        variant: "destructive",
      });
    },
  });
}

export function useAdminStats(users?: User[], products?: Product[]) {
  const totalUsers = users?.length || 0;
  const verifiedUsers = users?.filter((u) => u.isVerified).length || 0;
  const totalProducts = products?.length || 0;
  const flaggedProducts = products?.filter((p) => p.isFlagged).length || 0;

  return {
    totalUsers,
    verifiedUsers,
    totalProducts,
    flaggedProducts,
  };
}
