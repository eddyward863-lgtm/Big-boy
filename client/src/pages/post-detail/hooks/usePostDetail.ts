import { useState, useRef, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { ReactionType } from "../../the-plug/constants";
import type { PostWithAuthor, Comment } from "../../the-plug/types";

export type CommentSortFilter = "relevant" | "recent" | "liked";

export interface CommentWithReplies extends Comment {
  likesCount?: number;
  isLiked?: boolean;
  replies?: CommentWithReplies[];
  parentId?: string | null;
}

export function usePostDetail(postId: string) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [commentText, setCommentText] = useState("");
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [commentFilter, setCommentFilter] = useState<CommentSortFilter>("relevant");
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [repostedPosts, setRepostedPosts] = useState<Set<string>>(new Set());
  const [bookmarkedPosts, setBookmarkedPosts] = useState<Set<string>>(new Set());
  const [likedComments, setLikedComments] = useState<Set<string>>(new Set());
  const [optimisticFollows, setOptimisticFollows] = useState<Map<string, boolean>>(new Map());
  const [userReactions, setUserReactions] = useState<Map<string, ReactionType>>(new Map());
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const viewedPostsRef = useRef<Set<string>>(new Set());

  const { data: post, isLoading: postLoading, error: postError } = useQuery<PostWithAuthor>({
    queryKey: ["/api/social-posts", postId],
    enabled: !!postId,
  });

  const { data: comments = [], isLoading: commentsLoading } = useQuery<CommentWithReplies[]>({
    queryKey: ["/api/social-posts", postId, "comments"],
    enabled: !!postId,
  });

  const sortedComments = useCallback(() => {
    if (!comments) return [];
    
    const sorted = [...comments];
    switch (commentFilter) {
      case "recent":
        return sorted.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case "liked":
        return sorted.sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0));
      case "relevant":
      default:
        return sorted.sort((a, b) => {
          const aScore = (a.likesCount || 0) + (a.replies?.length || 0);
          const bScore = (b.likesCount || 0) + (b.replies?.length || 0);
          return bScore - aScore;
        });
    }
  }, [comments, commentFilter]);

  const likeMutation = useMutation({
    mutationFn: async (id: string) => (await apiRequest("POST", `/api/social-posts/${id}/like`)).json(),
    onMutate: (id) => {
      setLikedPosts(prev => {
        const s = new Set(prev);
        s.has(id) ? s.delete(id) : s.add(id);
        return s;
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts", postId] });
    },
  });

  const repostMutation = useMutation({
    mutationFn: async (id: string) => (await apiRequest("POST", `/api/social-posts/${id}/repost`)).json(),
    onMutate: (id) => {
      setRepostedPosts(prev => {
        const s = new Set(prev);
        s.has(id) ? s.delete(id) : s.add(id);
        return s;
      });
    },
    onSuccess: (data) => {
      toast({ title: data.action === "reposted" ? "Reposted!" : "Removed repost" });
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts", postId] });
    },
  });

  const bookmarkMutation = useMutation({
    mutationFn: async (id: string) => (await apiRequest("POST", `/api/social-posts/${id}/bookmark`)).json(),
    onMutate: (id) => {
      setBookmarkedPosts(prev => {
        const s = new Set(prev);
        s.has(id) ? s.delete(id) : s.add(id);
        return s;
      });
    },
    onSuccess: (data) => {
      toast({ title: data.action === "bookmarked" ? "Added to bookmarks" : "Removed from bookmarks" });
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts", postId] });
    },
  });

  const commentMutation = useMutation({
    mutationFn: async ({ content, parentId }: { content: string; parentId?: string }) => {
      const response = await apiRequest("POST", `/api/social-posts/${postId}/comments`, { 
        content,
        parentId 
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to post comment");
      }
      return response.json();
    },
    onSuccess: () => {
      setCommentText("");
      setReplyText({});
      setReplyingTo(null);
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts", postId, "comments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts", postId] });
      toast({ title: "Comment posted!" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to post comment", description: error.message, variant: "destructive" });
    },
  });

  const likeCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      const response = await apiRequest("POST", `/api/social-posts/${postId}/comments/${commentId}/like`);
      return response.json();
    },
    onMutate: (commentId) => {
      setLikedComments(prev => {
        const s = new Set(prev);
        s.has(commentId) ? s.delete(commentId) : s.add(commentId);
        return s;
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts", postId, "comments"] });
    },
  });

  const followMutation = useMutation({
    mutationFn: async ({ userId, isCurrentlyFollowing }: { userId: string; isCurrentlyFollowing: boolean }) => {
      isCurrentlyFollowing 
        ? await apiRequest("DELETE", `/api/users/${userId}/follow`) 
        : await apiRequest("POST", `/api/users/${userId}/follow`);
      return { action: isCurrentlyFollowing ? "unfollowed" : "followed", userId };
    },
    onMutate: ({ userId, isCurrentlyFollowing }) => {
      setOptimisticFollows(prev => new Map(prev).set(userId, !isCurrentlyFollowing));
    },
    onSuccess: (data) => {
      toast({ title: data.action === "followed" ? "Following!" : "Unfollowed" });
      setOptimisticFollows(new Map());
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts", postId] });
    },
    onError: (error: any, { userId }) => {
      setOptimisticFollows(prev => {
        const m = new Map(prev);
        m.delete(userId);
        return m;
      });
      toast({ title: error.message || "Failed to update follow status", variant: "destructive" });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: async (id: string) => (await apiRequest("DELETE", `/api/social-posts/${id}`)).json(),
    onSuccess: () => {
      toast({ title: "Post deleted" });
      setLocation("/the-plug");
    },
  });

  const trackViewMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("POST", `/api/social-posts/${id}/view`);
    },
  });

  const trackShareMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("POST", `/api/social-posts/${id}/share`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts", postId] });
    },
  });

  const reactToPostMutation = useMutation({
    mutationFn: async ({ id, reactionType }: { id: string; reactionType: ReactionType }) =>
      (await apiRequest("POST", `/api/social-posts/${id}/react`, { reactionType })).json(),
    onMutate: ({ id, reactionType }) => {
      setUserReactions(prev => {
        const m = new Map(prev);
        if (m.get(id) === reactionType) {
          m.delete(id);
        } else {
          m.set(id, reactionType);
        }
        return m;
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts", postId] });
    },
  });

  const votePollMutation = useMutation({
    mutationFn: async ({ id, optionId }: { id: string; optionId: string }) =>
      (await apiRequest("POST", `/api/social-posts/${id}/poll/vote`, { optionId })).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts", postId] });
    },
  });

  const handleLike = useCallback(() => {
    if (postId) likeMutation.mutate(postId);
  }, [postId, likeMutation]);

  const handleRepost = useCallback(() => {
    if (postId) repostMutation.mutate(postId);
  }, [postId, repostMutation]);

  const handleBookmark = useCallback(() => {
    if (postId) bookmarkMutation.mutate(postId);
  }, [postId, bookmarkMutation]);

  const handleComment = useCallback(() => {
    if (commentText.trim()) {
      commentMutation.mutate({ content: commentText.trim() });
    }
  }, [commentText, commentMutation]);

  const handleReply = useCallback((parentId: string) => {
    const text = replyText[parentId];
    if (text?.trim()) {
      commentMutation.mutate({ content: text.trim(), parentId });
    }
  }, [replyText, commentMutation]);

  const handleLikeComment = useCallback((commentId: string) => {
    likeCommentMutation.mutate(commentId);
  }, [likeCommentMutation]);

  const handleFollow = useCallback((userId: string, isFollowing: boolean) => {
    followMutation.mutate({ userId, isCurrentlyFollowing: isFollowing });
  }, [followMutation]);

  const handleDelete = useCallback(() => {
    if (postId) deletePostMutation.mutate(postId);
  }, [postId, deletePostMutation]);

  const handleShare = useCallback(() => {
    if (postId) {
      trackShareMutation.mutate(postId);
      setShareDialogOpen(true);
    }
  }, [postId, trackShareMutation]);

  const copyPostLink = useCallback(() => {
    navigator.clipboard.writeText(`${window.location.origin}/post/${postId}`);
    toast({ title: "Link copied to clipboard" });
    setShareDialogOpen(false);
  }, [postId, toast]);

  const handleReact = useCallback((reactionType: ReactionType) => {
    if (postId) reactToPostMutation.mutate({ id: postId, reactionType });
  }, [postId, reactToPostMutation]);

  const handleVotePoll = useCallback((optionId: string) => {
    if (postId) votePollMutation.mutate({ id: postId, optionId });
  }, [postId, votePollMutation]);

  const trackPostView = useCallback(() => {
    if (postId && !viewedPostsRef.current.has(postId)) {
      viewedPostsRef.current.add(postId);
      trackViewMutation.mutate(postId);
    }
  }, [postId, trackViewMutation]);

  const isPostLiked = useCallback(() => {
    return likedPosts.has(postId) || post?.isLiked;
  }, [postId, likedPosts, post?.isLiked]);

  const isPostReposted = useCallback(() => {
    return repostedPosts.has(postId) || post?.isReposted;
  }, [postId, repostedPosts, post?.isReposted]);

  const isPostBookmarked = useCallback(() => {
    return bookmarkedPosts.has(postId) || post?.isBookmarked;
  }, [postId, bookmarkedPosts, post?.isBookmarked]);

  const isUserFollowed = useCallback((authorId: string) => {
    return optimisticFollows.has(authorId) 
      ? optimisticFollows.get(authorId) 
      : post?.isFollowingAuthor || false;
  }, [optimisticFollows, post?.isFollowingAuthor]);

  const isCommentLiked = useCallback((commentId: string) => {
    return likedComments.has(commentId);
  }, [likedComments]);

  const getPostReaction = useCallback((): ReactionType | undefined => {
    return userReactions.get(postId) || post?.userReaction;
  }, [postId, userReactions, post?.userReaction]);

  const goBack = useCallback(() => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      setLocation("/the-plug");
    }
  }, [setLocation]);

  return {
    user,
    post,
    postLoading,
    postError,
    comments: sortedComments(),
    commentsLoading,
    commentText,
    setCommentText,
    replyText,
    setReplyText,
    replyingTo,
    setReplyingTo,
    commentFilter,
    setCommentFilter,
    shareDialogOpen,
    setShareDialogOpen,
    viewedPostsRef,
    handleLike,
    handleRepost,
    handleBookmark,
    handleComment,
    handleReply,
    handleLikeComment,
    handleFollow,
    handleDelete,
    handleShare,
    copyPostLink,
    handleReact,
    handleVotePoll,
    trackPostView,
    isPostLiked,
    isPostReposted,
    isPostBookmarked,
    isUserFollowed,
    isCommentLiked,
    getPostReaction,
    goBack,
    likeMutationPending: likeMutation.isPending,
    repostMutationPending: repostMutation.isPending,
    bookmarkMutationPending: bookmarkMutation.isPending,
    commentMutationPending: commentMutation.isPending,
    followMutationPending: followMutation.isPending,
  };
}
