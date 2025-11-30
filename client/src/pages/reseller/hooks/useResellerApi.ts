import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function useResellerApi() {
  const { toast } = useToast();
  const [showApiTerminal, setShowApiTerminal] = useState(false);
  const [showApiSecret, setShowApiSecret] = useState(false);

  const generateApiMutation = useMutation({
    mutationFn: async (credentials: { apiKey: string; apiSecret: string; webhookSecret: string }) => {
      const response = await apiRequest("POST", "/api/reseller/api-keys", credentials);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "API credentials generated and saved" });
      queryClient.invalidateQueries({ queryKey: ["/api/reseller"] });
      setShowApiTerminal(false);
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to generate API credentials",
        variant: "destructive"
      });
    },
  });

  const regenerateApiMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", "/api/reseller/api-keys");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "API Keys Revoked", description: "Your old API keys have been revoked. Generate new ones." });
      queryClient.invalidateQueries({ queryKey: ["/api/reseller"] });
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to revoke API keys",
        variant: "destructive"
      });
    },
  });

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: `${label} copied to clipboard` });
  };

  return {
    showApiTerminal,
    setShowApiTerminal,
    showApiSecret,
    setShowApiSecret,
    generateApiMutation,
    regenerateApiMutation,
    copyToClipboard,
  };
}
