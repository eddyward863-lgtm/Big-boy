import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { MAX_CHAR_COUNT, MAX_IMAGES, type ReactionType } from "../constants";
import type { Draft, PostWithAuthor, Comment, MediaPreview, FeedTab, SponsoredAd, PollOption } from "../types";
import { getDrafts, saveDraftToStorage, deleteDraftFromStorage } from "./utils";

const NEW_POSTS_CHECK_INTERVAL = 30000;

export function usePlugFeed() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const searchString = useSearch();

  const { initialTab, hashtagFilter } = useMemo(() => {
    const params = new URLSearchParams(searchString);
    const tab = params.get("tab");
    const hashtag = params.get("hashtag");
    
    let feedTab: FeedTab = "for_you";
    if (tab === "bookmarks") feedTab = "bookmarks";
    else if (tab === "following") feedTab = "following";
    
    return { 
      initialTab: feedTab, 
      hashtagFilter: hashtag || null 
    };
  }, [searchString]);

  const [activeTab, setActiveTab] = useState<FeedTab>(initialTab);
  const [newPostContent, setNewPostContent] = useState("");
  const [selectedMedia, setSelectedMedia] = useState<File[]>([]);
  const [mediaPreviews, setMediaPreviews] = useState<MediaPreview[]>([]);
  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [expandedComments, setExpandedComments] = useState<string | null>(null);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [repostedPosts, setRepostedPosts] = useState<Set<string>>(new Set());
  const [bookmarkedPosts, setBookmarkedPosts] = useState<Set<string>>(new Set());
  const [optimisticFollows, setOptimisticFollows] = useState<Map<string, boolean>>(new Map());
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [sharePost, setSharePost] = useState<PostWithAuthor | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [showDrafts, setShowDrafts] = useState(false);
  const [showPollCreator, setShowPollCreator] = useState(false);
  const [pollOptions, setPollOptions] = useState<PollOption[]>([
    { id: "1", text: "", votes: 0 },
    { id: "2", text: "", votes: 0 },
  ]);
  const [pollDuration, setPollDuration] = useState(24);
  const [userReactions, setUserReactions] = useState<Map<string, ReactionType>>(new Map());
  const [replyRestriction, setReplyRestriction] = useState<"everyone" | "verified" | "followers" | "mentioned">("everyone");
  
  const [newPostsCount, setNewPostsCount] = useState(0);
  const [isLoadingNewPosts, setIsLoadingNewPosts] = useState(false);
  const latestPostIdRef = useRef<string | null>(null);
  const latestPostTimestampRef = useRef<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const viewedPostsRef = useRef<Set<string>>(new Set());

  useEffect(() => { setActiveTab(initialTab); }, [initialTab]);
  useEffect(() => { setDrafts(getDrafts()); }, []);

  useEffect(() => {
    if (showComposeModal) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
      document.body.style.top = `-${window.scrollY}px`;
    } else {
      const scrollY = document.body.style.top;
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.top = '';
      if (scrollY) window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.top = '';
    };
  }, [showComposeModal]);

  const handleTabChange = useCallback((newTab: string) => {
    setActiveTab(newTab as FeedTab);
    setNewPostsCount(0);
    latestPostIdRef.current = null;
    latestPostTimestampRef.current = null;
    setLocation(newTab === "for_you" ? "/the-plug" : `/the-plug?tab=${newTab}`);
  }, [setLocation]);

  const feedQueryKey = useMemo(() => 
    hashtagFilter 
      ? ["/api/feed", { type: activeTab, hashtag: hashtagFilter }]
      : ["/api/feed", { type: activeTab }],
    [activeTab, hashtagFilter]
  );

  const { data: posts, isLoading, refetch: refetchFeed } = useQuery<PostWithAuthor[]>({
    queryKey: feedQueryKey,
    staleTime: 30000,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (posts && posts.length > 0 && !latestPostIdRef.current) {
      latestPostIdRef.current = posts[0].id;
      latestPostTimestampRef.current = posts[0].createdAt;
    }
  }, [posts]);

  useEffect(() => {
    if (activeTab === "bookmarks") return;
    
    const checkForNewPosts = async () => {
      if (!latestPostTimestampRef.current) return;
      
      try {
        const params = new URLSearchParams({
          type: activeTab,
          since: latestPostTimestampRef.current,
          countOnly: "true",
        });
        
        if (hashtagFilter) {
          params.set("hashtag", hashtagFilter);
        }
        
        const response = await fetch(`/api/feed/new-count?${params.toString()}`, {
          credentials: "include",
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.count > 0) {
            setNewPostsCount(data.count);
          }
        }
      } catch (error) {
        console.error("Failed to check for new posts:", error);
      }
    };

    const intervalId = setInterval(checkForNewPosts, NEW_POSTS_CHECK_INTERVAL);
    
    return () => clearInterval(intervalId);
  }, [activeTab, hashtagFilter]);

  const loadNewPosts = useCallback(async () => {
    setIsLoadingNewPosts(true);
    try {
      await refetchFeed();
      setNewPostsCount(0);
      
      window.scrollTo({ top: 0, behavior: "smooth" });
      
      const cachedPosts = queryClient.getQueryData<PostWithAuthor[]>(feedQueryKey);
      if (cachedPosts && cachedPosts.length > 0) {
        latestPostIdRef.current = cachedPosts[0].id;
        latestPostTimestampRef.current = cachedPosts[0].createdAt;
      }
    } catch (error) {
      toast({ title: "Failed to load new posts", variant: "destructive" });
    } finally {
      setIsLoadingNewPosts(false);
    }
  }, [refetchFeed, feedQueryKey, toast]);

  const clearHashtagFilter = useCallback(() => {
    setNewPostsCount(0);
    latestPostIdRef.current = null;
    latestPostTimestampRef.current = null;
    setLocation("/the-plug");
  }, [setLocation]);

  const { data: sponsoredAds = [] } = useQuery<SponsoredAd[]>({
    queryKey: ["/api/ads/active", { type: "plug" }],
  });

  const { data: comments } = useQuery<Comment[]>({
    queryKey: ["/api/social-posts", expandedComments, "comments"],
    enabled: !!expandedComments,
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: { content: string; media: File[]; replyRestriction?: string }) => {
      const formData = new FormData();
      formData.append("content", data.content);
      if (data.replyRestriction) formData.append("replyRestriction", data.replyRestriction);
      data.media.forEach((file) => formData.append("media", file));
      const response = await fetch("/api/social-posts", { method: "POST", body: formData, credentials: "include" });
      if (!response.ok) throw new Error("Failed to create post");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Post created!" });
      setNewPostContent(""); setSelectedMedia([]); setMediaPreviews([]); setShowComposeModal(false); setReplyRestriction("everyone");
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] });
      latestPostIdRef.current = null;
      latestPostTimestampRef.current = null;
      setNewPostsCount(0);
    },
    onError: () => { toast({ title: "Failed to create post", variant: "destructive" }); },
  });

  const likeMutation = useMutation({
    mutationFn: async (postId: string) => (await apiRequest("POST", `/api/social-posts/${postId}/like`)).json(),
    onMutate: (postId) => { setLikedPosts(prev => { const s = new Set(prev); s.has(postId) ? s.delete(postId) : s.add(postId); return s; }); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/feed"] }); },
  });

  const repostMutation = useMutation({
    mutationFn: async (postId: string) => (await apiRequest("POST", `/api/social-posts/${postId}/repost`)).json(),
    onMutate: (postId) => { setRepostedPosts(prev => { const s = new Set(prev); s.has(postId) ? s.delete(postId) : s.add(postId); return s; }); },
    onSuccess: (data) => { toast({ title: data.action === "reposted" ? "Reposted!" : "Removed repost" }); queryClient.invalidateQueries({ queryKey: ["/api/feed"] }); },
  });

  const commentMutation = useMutation({
    mutationFn: async ({ postId, content }: { postId: string; content: string }) => {
      const response = await apiRequest("POST", `/api/social-posts/${postId}/comments`, { content });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to post comment");
      }
      return response.json();
    },
    onSuccess: (_, { postId }) => { 
      setCommentText(prev => ({ ...prev, [postId]: "" })); 
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts", postId, "comments"] }); 
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] }); 
      toast({ title: "Comment posted!" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to post comment", description: error.message, variant: "destructive" });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => (await apiRequest("DELETE", `/api/social-posts/${postId}`)).json(),
    onSuccess: () => { toast({ title: "Post deleted" }); queryClient.invalidateQueries({ queryKey: ["/api/feed"] }); },
  });

  const followMutation = useMutation({
    mutationFn: async ({ userId, isCurrentlyFollowing }: { userId: string; isCurrentlyFollowing: boolean }) => {
      isCurrentlyFollowing ? await apiRequest("DELETE", `/api/users/${userId}/follow`) : await apiRequest("POST", `/api/users/${userId}/follow`);
      return { action: isCurrentlyFollowing ? "unfollowed" : "followed", userId };
    },
    onMutate: ({ userId, isCurrentlyFollowing }) => { setOptimisticFollows(prev => new Map(prev).set(userId, !isCurrentlyFollowing)); },
    onSuccess: (data) => {
      toast({ title: data.action === "followed" ? "Following!" : "Unfollowed" }); setOptimisticFollows(new Map());
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", data.userId, "follow-stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", data.userId, "followers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"] });
    },
    onError: (error: any, { userId }) => { setOptimisticFollows(prev => { const m = new Map(prev); m.delete(userId); return m; }); toast({ title: error.message || "Failed to update follow status", variant: "destructive" }); },
  });

  const bookmarkMutation = useMutation({
    mutationFn: async (postId: string) => (await apiRequest("POST", `/api/social-posts/${postId}/bookmark`)).json(),
    onMutate: (postId) => { setBookmarkedPosts(prev => { const s = new Set(prev); s.has(postId) ? s.delete(postId) : s.add(postId); return s; }); },
    onSuccess: (data) => { toast({ title: data.action === "bookmarked" ? "Added to bookmarks" : "Removed from bookmarks" }); queryClient.invalidateQueries({ queryKey: ["/api/feed"] }); },
  });

  const trackViewMutation = useMutation({ mutationFn: async (postId: string) => { await apiRequest("POST", `/api/social-posts/${postId}/view`); } });
  const trackShareMutation = useMutation({ mutationFn: async (postId: string) => { await apiRequest("POST", `/api/social-posts/${postId}/share`); }, onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/feed"] }); } });

  const handleMediaUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + selectedMedia.length > MAX_IMAGES) { toast({ title: `Maximum ${MAX_IMAGES} media files allowed`, variant: "destructive" }); return; }
    setSelectedMedia(prev => [...prev, ...files]);
    files.forEach(file => {
      const isVideo = file.type.startsWith('video/');
      const reader = new FileReader();
      reader.onloadend = () => { setMediaPreviews(prev => [...prev, { url: reader.result as string, type: isVideo ? 'video' : 'image' }]); };
      reader.readAsDataURL(file);
    });
  }, [selectedMedia.length, toast]);

  const reactToPostMutation = useMutation({
    mutationFn: async ({ postId, reactionType }: { postId: string; reactionType: ReactionType }) => 
      (await apiRequest("POST", `/api/social-posts/${postId}/react`, { reactionType })).json(),
    onMutate: ({ postId, reactionType }) => {
      setUserReactions(prev => {
        const m = new Map(prev);
        if (m.get(postId) === reactionType) {
          m.delete(postId);
        } else {
          m.set(postId, reactionType);
        }
        return m;
      });
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/feed"] }); },
  });

  const votePollMutation = useMutation({
    mutationFn: async ({ postId, optionId }: { postId: string; optionId: string }) =>
      (await apiRequest("POST", `/api/social-posts/${postId}/poll/vote`, { optionId })).json(),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/feed"] }); },
  });

  const handleReactToPost = useCallback((postId: string, reactionType: ReactionType) => {
    reactToPostMutation.mutate({ postId, reactionType });
  }, [reactToPostMutation]);

  const handleVotePoll = useCallback((postId: string, optionId: string) => {
    votePollMutation.mutate({ postId, optionId });
  }, [votePollMutation]);

  const getPostReaction = useCallback((post: PostWithAuthor): ReactionType | undefined => {
    return userReactions.get(post.id) || post.userReaction;
  }, [userReactions]);

  const addPollOption = useCallback(() => {
    if (pollOptions.length < 4) {
      setPollOptions(prev => [...prev, { id: String(prev.length + 1), text: "", votes: 0 }]);
    }
  }, [pollOptions.length]);

  const removePollOption = useCallback((id: string) => {
    if (pollOptions.length > 2) {
      setPollOptions(prev => prev.filter(opt => opt.id !== id));
    }
  }, [pollOptions.length]);

  const updatePollOption = useCallback((id: string, text: string) => {
    setPollOptions(prev => prev.map(opt => opt.id === id ? { ...opt, text } : opt));
  }, []);

  const resetPoll = useCallback(() => {
    setShowPollCreator(false);
    setPollOptions([
      { id: "1", text: "", votes: 0 },
      { id: "2", text: "", votes: 0 },
    ]);
    setPollDuration(24);
  }, []);

  const removeMedia = useCallback((index: number) => { setSelectedMedia(prev => prev.filter((_, i) => i !== index)); setMediaPreviews(prev => prev.filter((_, i) => i !== index)); }, []);

  const handleCreatePost = useCallback(() => {
    if (!newPostContent.trim() && selectedMedia.length === 0 && !showPollCreator) { toast({ title: "Please add some content", variant: "destructive" }); return; }
    if (newPostContent.length > MAX_CHAR_COUNT) { toast({ title: `Post exceeds ${MAX_CHAR_COUNT} characters`, variant: "destructive" }); return; }
    if (showPollCreator && pollOptions.some(opt => !opt.text.trim())) { toast({ title: "Please fill in all poll options", variant: "destructive" }); return; }
    createPostMutation.mutate({ content: newPostContent, media: selectedMedia, replyRestriction });
    resetPoll();
  }, [newPostContent, selectedMedia, toast, createPostMutation, showPollCreator, pollOptions, resetPoll, replyRestriction]);

  const handleSaveDraft = useCallback(() => {
    if (newPostContent.trim()) { saveDraftToStorage(newPostContent); setDrafts(getDrafts()); toast({ title: "Draft saved" }); setNewPostContent(""); setSelectedMedia([]); setMediaPreviews([]); setShowComposeModal(false); resetPoll(); }
  }, [newPostContent, toast, resetPoll]);

  const handleLoadDraft = useCallback((draft: Draft) => { setNewPostContent(draft.content); deleteDraftFromStorage(draft.id); setDrafts(getDrafts()); setShowDrafts(false); toast({ title: "Draft loaded" }); }, [toast]);
  const handleDeleteDraft = useCallback((id: string) => { deleteDraftFromStorage(id); setDrafts(getDrafts()); toast({ title: "Draft deleted" }); }, [toast]);
  const handleShare = useCallback((post: PostWithAuthor) => { trackShareMutation.mutate(post.id); setSharePost(post); setShareDialogOpen(true); }, [trackShareMutation]);
  const copyPostLink = useCallback(() => { if (sharePost) { navigator.clipboard.writeText(`${window.location.origin}/the-plug?post=${sharePost.id}`); toast({ title: "Link copied to clipboard" }); setShareDialogOpen(false); } }, [sharePost, toast]);

  const isPostLiked = useCallback((post: PostWithAuthor) => likedPosts.has(post.id) || post.isLiked, [likedPosts]);
  const isPostReposted = useCallback((post: PostWithAuthor) => repostedPosts.has(post.id) || post.isReposted, [repostedPosts]);
  const isPostBookmarked = useCallback((post: PostWithAuthor) => bookmarkedPosts.has(post.id) || post.isBookmarked, [bookmarkedPosts]);
  const trackPostView = useCallback((postId: string) => { if (!viewedPostsRef.current.has(postId)) { viewedPostsRef.current.add(postId); trackViewMutation.mutate(postId); } }, [trackViewMutation]);
  const isUserFollowed = useCallback((authorId: string, post: PostWithAuthor) => optimisticFollows.has(authorId) ? optimisticFollows.get(authorId) : post.isFollowingAuthor || false, [optimisticFollows]);

  const charCount = newPostContent.length;
  const isOverLimit = charCount > MAX_CHAR_COUNT;
  const charCountColor = isOverLimit ? "text-destructive" : charCount > MAX_CHAR_COUNT - 20 ? "text-amber-500" : "text-muted-foreground";

  return {
    user, activeTab, handleTabChange, posts, isLoading, sponsoredAds, comments, expandedComments, setExpandedComments,
    commentText, setCommentText, newPostContent, setNewPostContent, selectedMedia, mediaPreviews,
    showComposeModal, setShowComposeModal, shareDialogOpen, setShareDialogOpen, sharePost, drafts, showDrafts, setShowDrafts,
    showPollCreator, setShowPollCreator, pollOptions, pollDuration, setPollDuration,
    addPollOption, removePollOption, updatePollOption, resetPoll,
    handleReactToPost, handleVotePoll, getPostReaction,
    replyRestriction, setReplyRestriction,
    fileInputRef, viewedPostsRef, createPostMutation, likeMutation, repostMutation, commentMutation, deletePostMutation,
    followMutation, bookmarkMutation, handleMediaUpload, removeMedia, handleCreatePost, handleSaveDraft, handleLoadDraft,
    handleDeleteDraft, handleShare, copyPostLink, isPostLiked, isPostReposted, isPostBookmarked, trackPostView, isUserFollowed,
    charCount, isOverLimit, charCountColor, hashtagFilter, clearHashtagFilter,
    newPostsCount, isLoadingNewPosts, loadNewPosts,
  };
}
