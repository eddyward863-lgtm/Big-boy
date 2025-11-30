import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { CommunityWithOwner, PostWithAuthor, CommentWithAuthor } from "../types";

export function useAllCommunities() {
  return useQuery<CommunityWithOwner[]>({
    queryKey: ['/api/communities'],
  });
}

export function useJoinedCommunities() {
  return useQuery<CommunityWithOwner[]>({
    queryKey: ['/api/communities/joined'],
  });
}

export function useCommunityBySlug(slug: string) {
  return useQuery<CommunityWithOwner>({
    queryKey: ['/api/communities', slug],
  });
}

export function useCommunityPosts(communityId: string | undefined) {
  return useQuery<PostWithAuthor[]>({
    queryKey: ['/api/communities', communityId, 'posts'],
    enabled: !!communityId,
  });
}

export function usePostComments(postId: string | null, open: boolean) {
  return useQuery<CommentWithAuthor[]>({
    queryKey: ['/api/community-posts', postId, 'comments'],
    enabled: !!postId && open,
  });
}

export function useJoinCommunity(communityId: string | undefined, slug: string) {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', `/api/communities/${communityId}/join`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/communities', slug] });
      queryClient.invalidateQueries({ queryKey: ['/api/communities/joined'] });
      toast({ title: "Joined community!" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useLeaveCommunity(communityId: string | undefined, slug: string) {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', `/api/communities/${communityId}/leave`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/communities', slug] });
      queryClient.invalidateQueries({ queryKey: ['/api/communities/joined'] });
      toast({ title: "Left community" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useLikePost(communityId: string | undefined) {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (postId: string) => {
      const res = await apiRequest('POST', `/api/community-posts/${postId}/like`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/communities', communityId, 'posts'] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useCreateCommunity(onSuccess: () => void) {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: {
      name: string;
      slug: string;
      description?: string;
      type: string;
      category: string;
      rules: string[];
    }) => {
      const res = await apiRequest('POST', '/api/communities', data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/communities'] });
      queryClient.invalidateQueries({ queryKey: ['/api/communities/joined'] });
      onSuccess();
      toast({ title: "Community created successfully!" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useCreatePost(communityId: string, onSuccess: () => void) {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: {
      title?: string;
      content: string;
      images?: string[];
    }) => {
      const res = await apiRequest('POST', `/api/communities/${communityId}/posts`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/communities', communityId, 'posts'] });
      onSuccess();
      toast({ title: "Post created!" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useAddComment(postId: string | null, communityId: string) {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: { content: string }) => {
      const res = await apiRequest('POST', `/api/community-posts/${postId}/comments`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/community-posts', postId, 'comments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/communities', communityId, 'posts'] });
      toast({ title: "Comment added!" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}
