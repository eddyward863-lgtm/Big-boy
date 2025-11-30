import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { SecretMessageLink } from "@shared/schema";
import { LINKS_REFETCH_INTERVAL } from "../constants";

export function useMessageLinks() {
  const { toast } = useToast();

  const { data: links, isLoading: linksLoading, refetch: refetchLinks } = useQuery<SecretMessageLink[]>({
    queryKey: ["/api/secret-links/mine"],
    refetchInterval: LINKS_REFETCH_INTERVAL,
  });

  const createLinkMutation = useMutation({
    mutationFn: async (data: { prompt: string }) => {
      const res = await apiRequest("POST", "/api/secret-links", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/secret-links/mine"] });
      toast({
        title: "Link created!",
        description: "Your secret message link is ready to share.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create link",
        variant: "destructive",
      });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const res = await apiRequest("PATCH", `/api/secret-links/${id}/toggle`, { isActive });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/secret-links/mine"] });
    },
  });

  const deleteLinkMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("DELETE", `/api/secret-links/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/secret-links/mine"] });
      queryClient.invalidateQueries({ queryKey: ["/api/secret-messages"] });
      toast({
        title: "Link deleted",
        description: "The link and all associated messages have been deleted.",
      });
    },
  });

  return {
    links,
    linksLoading,
    refetchLinks,
    createLink: createLinkMutation.mutate,
    isCreating: createLinkMutation.isPending,
    toggleLink: toggleMutation.mutate,
    deleteLink: deleteLinkMutation.mutate,
    isDeleting: deleteLinkMutation.isPending,
  };
}
