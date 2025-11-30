import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { VtuBeneficiary, NetworkType } from "../types";

interface CreateBeneficiaryParams {
  name: string;
  phoneNumber: string;
  network: NetworkType;
}

export function useBeneficiaries() {
  return useQuery<VtuBeneficiary[]>({
    queryKey: ["/api/vtu/beneficiaries"],
  });
}

export function useCreateBeneficiary() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateBeneficiaryParams) => {
      const response = await apiRequest("POST", "/api/vtu/beneficiaries", data);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Saved", description: "Beneficiary saved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/vtu/beneficiaries"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to save beneficiary", variant: "destructive" });
    },
  });
}

export function useDeleteBeneficiary() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/vtu/beneficiaries/${id}`);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Deleted", description: "Beneficiary removed" });
      queryClient.invalidateQueries({ queryKey: ["/api/vtu/beneficiaries"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to delete beneficiary", variant: "destructive" });
    },
  });
}
