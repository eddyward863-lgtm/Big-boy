import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { VerificationFormData } from "../types";

export function useVerification(onSuccess?: () => void) {
  const { toast } = useToast();

  const verificationMutation = useMutation({
    mutationFn: async (data: VerificationFormData) => {
      const response = await apiRequest("POST", "/api/users/verify-account", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Account Verified",
        description: "Your account has been successfully verified! You now have trust badges on your profile.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Verification Failed",
        description: error.message || "Failed to verify your account. Please try again.",
        variant: "destructive",
      });
    },
  });

  return verificationMutation;
}
