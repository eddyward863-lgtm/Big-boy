import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export function useAdActions() {
  const { toast } = useToast();

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/products/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/seller/products"] });
      toast({
        title: "Product deleted",
        description: "Your listing has been removed.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to delete",
        description: error.message || "Unable to delete listing",
        variant: "destructive",
      });
    },
  });

  const toggleVisibilityMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("POST", `/api/products/${id}/toggle-visibility`);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/seller/products"] });
      toast({
        title: data.isAvailable ? "Listing activated" : "Listing paused",
        description: data.isAvailable
          ? "Your listing is now visible to buyers."
          : "Your listing is now hidden from buyers.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to update",
        description: error.message || "Unable to update listing",
        variant: "destructive",
      });
    },
  });

  const markAsSoldMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("POST", `/api/products/${id}/sold`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/seller/products"] });
      toast({
        title: "Marked as sold",
        description: "Your listing has been marked as sold.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to mark as sold",
        description: error.message || "Unable to mark as sold",
        variant: "destructive",
      });
    },
  });

  const boostMutation = useMutation({
    mutationFn: async ({
      productId,
      type,
      duration,
      amount,
    }: {
      productId: string;
      type: string;
      duration: number;
      amount: string;
    }) => {
      const response = await apiRequest("POST", `/api/boosts`, {
        productId,
        type,
        duration,
        amount,
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/seller/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      toast({
        title: "Boost activated",
        description: data.newBalance
          ? `Your listing is now boosted! New wallet balance: ₦${parseFloat(data.newBalance).toLocaleString()}`
          : "Your listing is now boosted and will appear at the top of search results.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to boost",
        description: error.message || "Unable to boost listing",
        variant: "destructive",
      });
    },
  });

  return {
    deleteMutation,
    toggleVisibilityMutation,
    markAsSoldMutation,
    boostMutation,
  };
}
