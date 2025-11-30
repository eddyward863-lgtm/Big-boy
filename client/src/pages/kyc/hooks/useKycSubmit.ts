import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { KycFormData, PaymentInitResponse, NinSubmitResponse } from "../types";

export function useKycSubmit() {
  const { toast } = useToast();

  const initiatePaymentMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/kyc/initiate-payment");
      const result = await response.json();
      return result as PaymentInitResponse;
    },
    onError: (error: Error) => {
      toast({
        title: "Payment failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const submitNinMutation = useMutation({
    mutationFn: async (data: KycFormData & { kycId: string | null }) => {
      const response = await apiRequest("POST", "/api/kyc/submit-nin", {
        kycId: data.kycId,
        nin: data.nin,
        firstName: data.firstName,
        lastName: data.lastName,
        dateOfBirth: data.dateOfBirth,
        consent: data.consent,
      });
      const result = await response.json();
      return result as NinSubmitResponse;
    },
    onError: (error: Error) => {
      toast({
        title: "NIN verification failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const uploadSelfieMutation = useMutation({
    mutationFn: async ({ file, kycId }: { file: File; kycId: string }) => {
      const formData = new FormData();
      formData.append("selfie", file);
      formData.append("kycId", kycId);

      const response = await fetch("/api/kyc/upload-selfie", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to upload selfie");
      }

      return response.json();
    },
    onError: (error: Error) => {
      toast({
        title: "Selfie upload failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const refreshVerificationStatus = async () => {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    queryClient.invalidateQueries({ queryKey: ["/api/kyc/status"] });
    queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
  };

  return {
    initiatePaymentMutation,
    submitNinMutation,
    uploadSelfieMutation,
    refreshVerificationStatus,
  };
}
