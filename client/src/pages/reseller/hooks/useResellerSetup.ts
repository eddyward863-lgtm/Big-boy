import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { createResellerFormSchema, TIER_INFO, type CreateResellerFormData } from "../constants";
import type { ResellerTier, Wallet } from "../types";

export function useResellerSetup(wallet: Wallet | undefined) {
  const { toast } = useToast();
  const [selectedTier, setSelectedTier] = useState<ResellerTier>("business");
  const [step, setStep] = useState<"select" | "setup">("select");

  const form = useForm<CreateResellerFormData>({
    resolver: zodResolver(createResellerFormSchema),
    defaultValues: {
      tier: "business",
      siteName: "",
      subdomain: "",
      siteDescription: "",
      contactEmail: "",
      contactPhone: "",
      whatsappNumber: "",
      businessName: "",
    },
  });

  const createResellerMutation = useMutation({
    mutationFn: async (data: CreateResellerFormData) => {
      const response = await apiRequest("POST", "/api/reseller", data);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Your reseller site has been created!" });
      queryClient.invalidateQueries({ queryKey: ["/api/reseller"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to create reseller site",
        variant: "destructive"
      });
    },
  });

  const selectedTierInfo = TIER_INFO.find(t => t.id === selectedTier)!;
  const hasEnoughBalance = wallet && wallet.balance && parseFloat(wallet.balance) >= selectedTierInfo.price;

  const handleContinue = () => {
    form.setValue("tier", selectedTier);
    setStep("setup");
  };

  const handleBack = () => {
    setStep("select");
  };

  const onSubmit = (data: CreateResellerFormData) => {
    createResellerMutation.mutate(data);
  };

  return {
    selectedTier,
    setSelectedTier,
    step,
    setStep,
    form,
    createResellerMutation,
    selectedTierInfo,
    hasEnoughBalance,
    handleContinue,
    handleBack,
    onSubmit,
  };
}
