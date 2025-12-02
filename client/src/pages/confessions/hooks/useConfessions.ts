import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { ConfessionWithMeta } from "../types";
import type { Confession } from "@shared/schema";

export function useConfessions(selectedCategory: string, page: number) {
  return useQuery<{ confessions: ConfessionWithMeta[]; total: number }>({
    queryKey: ["/api/confessions", selectedCategory, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory !== "all") params.append("category", selectedCategory);
      params.append("page", page.toString());
      params.append("limit", "20");
      const res = await fetch(`/api/confessions?${params}`);
      if (!res.ok) throw new Error("Failed to fetch confessions");
      return res.json();
    },
  });
}

export function useTrendingConfessions() {
  return useQuery<Confession[]>({
    queryKey: ["/api/confessions/trending"],
    queryFn: async () => {
      const res = await fetch("/api/confessions/trending?limit=5");
      if (!res.ok) throw new Error("Failed to fetch trending");
      return res.json();
    },
  });
}

export function useConfessionDetail(confessionId: string | null) {
  return useQuery<ConfessionWithMeta>({
    queryKey: ["/api/confessions", confessionId],
    queryFn: async () => {
      if (!confessionId) return null;
      const res = await fetch(`/api/confessions/${confessionId}`);
      if (!res.ok) throw new Error("Failed to fetch confession");
      return res.json();
    },
    enabled: !!confessionId,
  });
}

export function useCreateConfession() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { 
      content: string; 
      category: string; 
      isAnonymous: boolean;
      mood?: string;
      hasContentWarning?: boolean;
    }) => {
      return apiRequest("POST", "/api/confessions", data);
    },
    onSuccess: () => {
      toast({ title: "Confession posted!", description: "Your confession will be visible after moderation." });
      queryClient.invalidateQueries({ queryKey: ["/api/confessions"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to post confession", variant: "destructive" });
    },
  });
}

export function useVoteConfession(selectedCategory: string, page: number) {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, voteType }: { id: string; voteType: "like" | "dislike" }) => {
      return apiRequest("POST", `/api/confessions/${id}/vote`, { voteType });
    },
    onMutate: async ({ id, voteType }) => {
      await queryClient.cancelQueries({ queryKey: ["/api/confessions"] });
      const previousData = queryClient.getQueryData(["/api/confessions", selectedCategory, page]);
      
      queryClient.setQueryData(["/api/confessions", selectedCategory, page], (old: any) => {
        if (!old?.confessions) return old;
        return {
          ...old,
          confessions: old.confessions.map((c: ConfessionWithMeta) => {
            if (c.id !== id) return c;
            const prevVote = c.userVote;
            const newVote = prevVote === voteType ? null : voteType;
            let likesCount = c.likesCount || 0;
            let dislikesCount = c.dislikesCount || 0;
            if (prevVote === "like") likesCount--;
            if (prevVote === "dislike") dislikesCount--;
            if (newVote === "like") likesCount++;
            if (newVote === "dislike") dislikesCount++;
            return { ...c, userVote: newVote, likesCount, dislikesCount };
          }),
        };
      });
      
      return { previousData };
    },
    onError: (error: any, variables, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(["/api/confessions", selectedCategory, page], context.previousData);
      }
      if (error?.message?.includes("401") || error?.message?.includes("Unauthorized")) {
        toast({ title: "Login Required", description: "Please login to vote on confessions", variant: "destructive" });
      } else {
        toast({ title: "Error", description: "Failed to vote", variant: "destructive" });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/confessions"] });
    },
  });
}

export function useAddComment(confessionId: string | null, onSuccess?: () => void) {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { content: string; isAnonymous: boolean }) => {
      if (!confessionId) return;
      return apiRequest("POST", `/api/confessions/${confessionId}/comments`, data);
    },
    onSuccess: () => {
      toast({ title: "Comment added!" });
      queryClient.invalidateQueries({ queryKey: ["/api/confessions"] });
      onSuccess?.();
    },
    onError: (error: any) => {
      if (error?.message?.includes("401") || error?.message?.includes("Unauthorized")) {
        toast({ title: "Login Required", description: "Please login to add comments", variant: "destructive" });
      } else {
        toast({ title: "Error", description: "Failed to add comment", variant: "destructive" });
      }
    },
  });
}

export function useDeleteConfession() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/confessions/${id}`);
    },
    onSuccess: () => {
      toast({ title: "Confession deleted" });
      queryClient.invalidateQueries({ queryKey: ["/api/confessions"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete confession", variant: "destructive" });
    },
  });
}

export function useReportConfession(onSuccess?: () => void) {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ confessionId, reason, description }: { confessionId: string; reason: string; description: string }) => {
      return apiRequest("POST", `/api/confessions/${confessionId}/report`, { reason, description });
    },
    onSuccess: () => {
      toast({ title: "Report submitted", description: "Thank you for helping keep the community safe." });
      onSuccess?.();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to submit report", variant: "destructive" });
    },
  });
}

export function useReactConfession(selectedCategory: string, page: number) {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, reactionType }: { id: string; reactionType: string }) => {
      return apiRequest("POST", `/api/confessions/${id}/react`, { reactionType });
    },
    onMutate: async ({ id, reactionType }) => {
      await queryClient.cancelQueries({ queryKey: ["/api/confessions"] });
      const previousData = queryClient.getQueryData(["/api/confessions", selectedCategory, page]);
      
      queryClient.setQueryData(["/api/confessions", selectedCategory, page], (old: any) => {
        if (!old?.confessions) return old;
        return {
          ...old,
          confessions: old.confessions.map((c: ConfessionWithMeta) => {
            if (c.id !== id) return c;
            const userReactions = c.userReactions || [];
            const reactions = c.reactions || { heart: 0, fire: 0, laugh: 0, cry: 0, mindblown: 0, clap: 0 };
            const isActive = userReactions.includes(reactionType as any);
            
            if (isActive) {
              return {
                ...c,
                userReactions: userReactions.filter(r => r !== reactionType),
                reactions: {
                  ...reactions,
                  [reactionType]: Math.max(0, (reactions[reactionType as keyof typeof reactions] || 0) - 1),
                },
              };
            } else {
              return {
                ...c,
                userReactions: [...userReactions, reactionType as any],
                reactions: {
                  ...reactions,
                  [reactionType]: (reactions[reactionType as keyof typeof reactions] || 0) + 1,
                },
              };
            }
          }),
        };
      });
      
      return { previousData };
    },
    onError: (error: any, variables, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(["/api/confessions", selectedCategory, page], context.previousData);
      }
      if (error?.message?.includes("401") || error?.message?.includes("Unauthorized")) {
        toast({ title: "Login Required", description: "Please login to react to confessions", variant: "destructive" });
      } else {
        toast({ title: "Error", description: "Failed to add reaction", variant: "destructive" });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/confessions"] });
    },
  });
}

export function useMeTooConfession(selectedCategory: string, page: number) {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      return apiRequest("POST", `/api/confessions/${id}/me-too`);
    },
    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: ["/api/confessions"] });
      const previousData = queryClient.getQueryData(["/api/confessions", selectedCategory, page]);
      
      queryClient.setQueryData(["/api/confessions", selectedCategory, page], (old: any) => {
        if (!old?.confessions) return old;
        return {
          ...old,
          confessions: old.confessions.map((c: ConfessionWithMeta) => {
            if (c.id !== id) return c;
            const wasActive = c.userMeToo;
            return {
              ...c,
              userMeToo: !wasActive,
              meTooCount: wasActive 
                ? Math.max(0, (c.meTooCount || 0) - 1) 
                : (c.meTooCount || 0) + 1,
            };
          }),
        };
      });
      
      return { previousData };
    },
    onError: (error: any, variables, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(["/api/confessions", selectedCategory, page], context.previousData);
      }
      if (error?.message?.includes("401") || error?.message?.includes("Unauthorized")) {
        toast({ title: "Login Required", description: "Please login to relate to confessions", variant: "destructive" });
      } else {
        toast({ title: "Error", description: "Failed to update", variant: "destructive" });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/confessions"] });
    },
  });
}

export function useConfessionActions(selectedCategory: string, page: number) {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const voteMutation = useVoteConfession(selectedCategory, page);
  const deleteMutation = useDeleteConfession();
  const reactMutation = useReactConfession(selectedCategory, page);
  const meTooMutation = useMeTooConfession(selectedCategory, page);

  const handleVote = useCallback((id: string, type: "like" | "dislike") => {
    if (!user) {
      toast({ title: "Login Required", description: "Please login to vote on confessions", variant: "destructive" });
      return;
    }
    voteMutation.mutate({ id, voteType: type });
  }, [voteMutation, user, toast]);

  const handleDelete = useCallback((id: string) => {
    if (confirm("Are you sure you want to delete this confession?")) {
      deleteMutation.mutate(id);
    }
  }, [deleteMutation]);

  const handleReact = useCallback((id: string, reactionType: string) => {
    if (!user) {
      toast({ title: "Login Required", description: "Please login to react to confessions", variant: "destructive" });
      return;
    }
    reactMutation.mutate({ id, reactionType });
  }, [reactMutation, user, toast]);

  const handleMeToo = useCallback((id: string) => {
    if (!user) {
      toast({ title: "Login Required", description: "Please login to relate to confessions", variant: "destructive" });
      return;
    }
    meTooMutation.mutate({ id });
  }, [meTooMutation, user, toast]);

  return {
    handleVote,
    handleDelete,
    handleReact,
    handleMeToo,
    voteMutation,
    deleteMutation,
    reactMutation,
    meTooMutation,
  };
}
