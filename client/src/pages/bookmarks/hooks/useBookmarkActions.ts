import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function useUnbookmark() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (postId: string) => {
      const response = await apiRequest("POST", `/api/social-posts/${postId}/bookmark`);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Removed from bookmarks" });
      queryClient.invalidateQueries({ queryKey: ["/api/users/me/bookmarks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] });
    },
    onError: () => {
      toast({ title: "Failed to remove bookmark", variant: "destructive" });
    },
  });
}

export function useLikePost() {
  return useMutation({
    mutationFn: async (postId: string) => {
      const response = await apiRequest("POST", `/api/social-posts/${postId}/like`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users/me/bookmarks"] });
    },
  });
}

export function useRepostPost() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (postId: string) => {
      const response = await apiRequest("POST", `/api/social-posts/${postId}/repost`);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.action === "reposted") {
        toast({ title: "Reposted!" });
      } else {
        toast({ title: "Removed repost" });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/users/me/bookmarks"] });
    },
  });
}

export function useAddComment() {
  return useMutation({
    mutationFn: async ({ postId, content }: { postId: string; content: string }) => {
      const response = await apiRequest("POST", `/api/social-posts/${postId}/comments`, { content });
      return response.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts", variables.postId, "comments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users/me/bookmarks"] });
    },
  });
}
