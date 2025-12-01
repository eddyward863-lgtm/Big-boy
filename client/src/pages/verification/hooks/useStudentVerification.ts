import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { StudentVerificationRequest, SubmitStudentVerification } from "@shared/schema";

export function useStudentVerification() {
  const { toast } = useToast();

  const verificationQuery = useQuery<StudentVerificationRequest | null>({
    queryKey: ["/api/verification/student"],
    retry: false,
  });

  const submitMutation = useMutation({
    mutationFn: async (data: SubmitStudentVerification) => {
      const response = await apiRequest("POST", "/api/verification/student", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Verification Submitted",
        description: "Your student ID verification request has been submitted for review.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/verification/student"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Submission Failed",
        description: error.message || "Failed to submit verification request. Please try again.",
        variant: "destructive",
      });
    },
  });

  return {
    verification: verificationQuery.data,
    isLoading: verificationQuery.isLoading,
    isError: verificationQuery.isError,
    submitVerification: submitMutation.mutate,
    isSubmitting: submitMutation.isPending,
  };
}
