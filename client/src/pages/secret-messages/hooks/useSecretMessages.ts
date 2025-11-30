import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { SecretMessageWithLink, UnreadCountResponse } from "../types";
import { MESSAGES_REFETCH_INTERVAL } from "../constants";

export function useSecretMessages() {
  const { toast } = useToast();

  const { data: messages, isLoading: messagesLoading, refetch: refetchMessages } = useQuery<SecretMessageWithLink[]>({
    queryKey: ["/api/secret-messages"],
    refetchInterval: MESSAGES_REFETCH_INTERVAL,
  });

  const { data: unreadCount, refetch: refetchUnreadCount } = useQuery<UnreadCountResponse>({
    queryKey: ["/api/secret-messages/unread-count"],
    refetchInterval: MESSAGES_REFETCH_INTERVAL,
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/secret-messages/${id}/read`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/secret-messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/secret-messages/unread-count"] });
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("DELETE", `/api/secret-messages/${id}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/secret-messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/secret-messages/unread-count"] });
      toast({
        title: "Message deleted",
        description: "The message has been deleted.",
      });
    },
  });

  return {
    messages,
    messagesLoading,
    refetchMessages,
    unreadCount,
    refetchUnreadCount,
    markRead: markReadMutation.mutate,
    deleteMessage: deleteMessageMutation.mutate,
    isDeleting: deleteMessageMutation.isPending,
  };
}
