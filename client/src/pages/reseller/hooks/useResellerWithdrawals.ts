import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { withdrawalFormSchema, type WithdrawalFormData } from "../constants";
import type { WithdrawalData } from "../types";

export function useResellerWithdrawals() {
  const { toast } = useToast();

  const { data: withdrawalData, isLoading: withdrawalsLoading } = useQuery<WithdrawalData>({
    queryKey: ["/api/reseller/withdrawals"],
  });

  const withdrawalForm = useForm<WithdrawalFormData>({
    resolver: zodResolver(withdrawalFormSchema),
    defaultValues: {
      amount: 0,
      bankName: "",
      accountNumber: "",
      accountName: "",
    },
  });

  const createWithdrawalMutation = useMutation({
    mutationFn: async (data: WithdrawalFormData) => {
      const response = await apiRequest("POST", "/api/reseller/withdraw", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({ title: "Success", description: data.message || "Withdrawal request submitted" });
      queryClient.invalidateQueries({ queryKey: ["/api/reseller/withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reseller/stats"] });
      withdrawalForm.reset();
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to submit withdrawal request",
        variant: "destructive"
      });
    },
  });

  return {
    withdrawalData,
    withdrawalsLoading,
    withdrawalForm,
    createWithdrawalMutation,
  };
}
