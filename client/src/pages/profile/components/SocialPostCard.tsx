import { useState, useRef, useCallback } from "react";
import { useLocation, Link } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Heart, MessageCircle, Repeat2, Bookmark, Share, Eye, Send, BadgeCheck, Store, Gift } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { formatCount } from "../utils";
import type { PostWithAuthor } from "../types";
import { GiftButton } from "@/components/features/GiftModal";

interface Comment {
  id: string;
  content: string;
  authorId: string;
  createdAt: string;
  author: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    profileImageUrl?: string | null;
    isVerified?: boolean | null;
  };
}

interface SocialPostCardProps {
  post: PostWithAuthor;
}

function VerifiedBadge({ size = "sm" }: { size?: "sm" | "md" }) {
  const sizeClasses = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  return (
    <div className="relative inline-flex">
      <BadgeCheck className={`${sizeClasses} text-primary fill-primary/10`} />
    </div>
  );
}

function SellerBadge() {
  return (
    <Badge
      variant="outline"
      className="text-[10px] px-1.5 py-0 h-4 border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400 font-medium gap-0.5"
    >
      <Store className="h-2.5 w-2.5" />
      Seller
    </Badge>
  );
}

function EKSUPlugBadge({ size = "sm" }: { size?: "sm" | "md" }) {
  const sizeClasses = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  return (
    <div className="relative inline-flex">
      <BadgeCheck className={`${sizeClasses} text-amber-500 fill-amber-500/20`} />
    </div>
  );
}

function getInitials(firstName?: string | null, lastName?: string | null): string {
  return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase() || "U";
}

function getUsername(author: { username?: string | null; firstName?: string | null; lastName?: string | null }): string {
  if (author?.username) return author.username;
  const firstName = author?.firstName?.toLowerCase() || '';
  const lastName = author?.lastName?.toLowerCase() || '';
  return `${firstName}${lastName}`.replace(/\s+/g, '') || 'user';
}

function isEKSUPlugAccount(author: { isSystemAccount?: boolean | null; systemAccountType?: string | null }): boolean {
  return author?.isSystemAccount === true && author?.systemAccountType === 'eksuplug';
}

function renderContentWithHashtags(content: string) {
  const parts = content.split(/([@#][\w]+)/g);
  return parts.map((part, index) => {
    if (part.startsWith('#')) {
      return (
        <Link key={index} href={`/the-plug?hashtag=${part.slice(1)}`}>
          <span className="text-primary hover:underline cursor-pointer">
            {part}
          </span>
        </Link>
      );
    }
    if (part.startsWith('@')) {
      const username = part.slice(1);
      return (
        <Link key={index} href={`/profile/${username}`}>
          <span className="text-primary hover:underline cursor-pointer">
            {part}
          </span>
        </Link>
      );
    }
    return part;
  });
}

function MediaGrid({ images, videos }: { images?: string[] | null; videos?: string[] | null }) {
  const allMedia = [
    ...(images || []).map(url => ({ url, type: 'image' as const })),
    ...(videos || []).map(url => ({ url, type: 'video' as const }))
  ];

  if (allMedia.length === 0) return null;

  const getGridClasses = () => {
    switch (allMedia.length) {
      case 1: return "grid-cols-1";
      case 2: return "grid-cols-2";
      case 3: return "grid-cols-2";
      case 4: return "grid-cols-2";
      default: return "grid-cols-2";
    }
  };

  const getItemClasses = (index: number, total: number) => {
    if (total === 1) return "aspect-video";
    if (total === 2) return "aspect-square";
    if (total === 3) {
      if (index === 0) return "row-span-2 aspect-[2/3]";
      return "aspect-square";
    }
    if (total >= 4) return "aspect-square";
    return "aspect-square";
  };

  return (
    <div className={`grid ${getGridClasses()} gap-0.5 rounded-xl overflow-hidden`}>
      {allMedia.slice(0, 4).map((media, idx) => {
        const isMoreThanFour = allMedia.length > 4 && idx === 3;

        return (
          <div
            key={idx}
            className={`relative ${getItemClasses(idx, allMedia.length)} overflow-hidden bg-muted`}
          >
            {media.type === 'video' ? (
              <video
                src={media.url}
                className="w-full h-full object-cover"
                controls
                playsInline
                preload="metadata"
              />
            ) : (
              <img
                src={media.url}
                alt={`Media ${idx + 1}`}
                className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                loading="lazy"
              />
            )}
            {isMoreThanFour && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <span className="text-white text-xl font-semibold">+{allMedia.length - 4}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function SocialPostCard({ post }: SocialPostCardProps) {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const viewedPostsRef = useRef<Set<string>>(new Set());
  
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [repostedPosts, setRepostedPosts] = useState<Set<string>>(new Set());
  const [bookmarkedPosts, setBookmarkedPosts] = useState<Set<string>>(new Set());
  const [expandedComments, setExpandedComments] = useState<string | null>(null);
  const [commentText, setCommentText] = useState<Record<string, string>>({});

  const { data: comments } = useQuery<Comment[]>({
    queryKey: ["/api/social-posts", expandedComments, "comments"],
    enabled: !!expandedComments,
  });

  const likeMutation = useMutation({
    mutationFn: async (postId: string) => (await apiRequest("POST", `/api/social-posts/${postId}/like`)).json(),
    onMutate: (postId) => { 
      setLikedPosts(prev => { 
        const s = new Set(prev); 
        s.has(postId) ? s.delete(postId) : s.add(postId); 
        return s; 
      }); 
    },
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] }); 
      queryClient.invalidateQueries({ queryKey: ["/api/users"] }); 
    },
  });

  const repostMutation = useMutation({
    mutationFn: async (postId: string) => (await apiRequest("POST", `/api/social-posts/${postId}/repost`)).json(),
    onMutate: (postId) => { 
      setRepostedPosts(prev => { 
        const s = new Set(prev); 
        s.has(postId) ? s.delete(postId) : s.add(postId); 
        return s; 
      }); 
    },
    onSuccess: (data) => { 
      toast({ title: data.action === "reposted" ? "Reposted!" : "Removed repost" }); 
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] }); 
      queryClient.invalidateQueries({ queryKey: ["/api/users"] }); 
    },
  });

  const bookmarkMutation = useMutation({
    mutationFn: async (postId: string) => (await apiRequest("POST", `/api/social-posts/${postId}/bookmark`)).json(),
    onMutate: (postId) => { 
      setBookmarkedPosts(prev => { 
        const s = new Set(prev); 
        s.has(postId) ? s.delete(postId) : s.add(postId); 
        return s; 
      }); 
    },
    onSuccess: (data) => { 
      toast({ title: data.action === "bookmarked" ? "Added to bookmarks" : "Removed from bookmarks" }); 
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] }); 
    },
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
      queryClient.invalidateQueries({ queryKey: ["/api/users"] }); 
      toast({ title: "Comment posted!" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to post comment", description: error.message, variant: "destructive" });
    },
  });

  const trackViewMutation = useMutation({ 
    mutationFn: async (postId: string) => { 
      await apiRequest("POST", `/api/social-posts/${postId}/view`); 
    } 
  });

  const trackShareMutation = useMutation({ 
    mutationFn: async (postId: string) => { 
      await apiRequest("POST", `/api/social-posts/${postId}/share`); 
    }, 
    onSuccess: () => { 
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] }); 
    } 
  });

  const trackPostView = useCallback((postId: string) => { 
    if (!viewedPostsRef.current.has(postId)) { 
      viewedPostsRef.current.add(postId); 
      trackViewMutation.mutate(postId); 
    } 
  }, [trackViewMutation]);

  const isPostLiked = likedPosts.has(post.id) || post.isLiked;
  const isPostReposted = repostedPosts.has(post.id) || post.isReposted;
  const isPostBookmarked = bookmarkedPosts.has(post.id) || post.isBookmarked;

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    likeMutation.mutate(post.id);
  };

  const handleRepost = (e: React.MouseEvent) => {
    e.stopPropagation();
    repostMutation.mutate(post.id);
  };

  const handleBookmark = (e: React.MouseEvent) => {
    e.stopPropagation();
    bookmarkMutation.mutate(post.id);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    trackShareMutation.mutate(post.id);
    const postUrl = `${window.location.origin}/post/${post.id}`;
    if (navigator.share) {
      navigator.share({
        title: `Post by ${post.author?.firstName || 'User'}`,
        text: post.content?.slice(0, 100) || 'Check out this post',
        url: postUrl,
      }).catch(() => {
        navigator.clipboard.writeText(postUrl);
        toast({ title: "Link copied to clipboard" });
      });
    } else {
      navigator.clipboard.writeText(postUrl);
      toast({ title: "Link copied to clipboard" });
    }
  };

  const handleToggleComments = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedComments(expandedComments === post.id ? null : post.id);
  };

  const handleComment = (postId: string, content: string) => {
    if (content.trim()) {
      commentMutation.mutate({ postId, content });
    }
  };

  const handleNavigateToPost = () => {
    setLocation(`/post/${post.id}`);
  };
  
  return (
    <motion.article
      ref={(el) => {
        if (el && !viewedPostsRef.current.has(post.id)) {
          const observer = new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  trackPostView(post.id);
                  observer.disconnect();
                }
              });
            },
            { threshold: 0.5 }
          );
          observer.observe(el);
        }
      }}
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1 }
      }}
      transition={{ duration: 0.15 }}
      data-testid={`profile-post-card-${post.id}`}
    >
      <Card className="mb-3 hover-elevate cursor-pointer" onClick={handleNavigateToPost}>
        <CardContent className="pt-4 pb-3">
          <div className="flex gap-3">
            <Link href={`/profile/${post.authorId}`} onClick={(e) => e.stopPropagation()}>
              <Avatar className="h-10 w-10 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity">
                <AvatarImage src={post.author?.profileImageUrl || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary font-medium text-sm">
                  {getInitials(post.author?.firstName, post.author?.lastName)}
                </AvatarFallback>
              </Avatar>
            </Link>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1 flex-wrap">
                <Link href={`/profile/${post.authorId}`} onClick={(e) => e.stopPropagation()}>
                  <span className={`font-bold text-[15px] hover:underline cursor-pointer ${isEKSUPlugAccount(post.author) ? 'text-amber-600 dark:text-amber-400' : ''}`}>
                    {post.author?.firstName} {post.author?.lastName}
                  </span>
                </Link>
                {isEKSUPlugAccount(post.author) ? (
                  <EKSUPlugBadge />
                ) : post.author?.isVerified ? (
                  <VerifiedBadge />
                ) : null}
                {post.author?.role === "seller" && !isEKSUPlugAccount(post.author) && (
                  <SellerBadge />
                )}
                <span className="text-muted-foreground text-[15px]">@{getUsername(post.author)}</span>
                <span className="text-muted-foreground text-[15px]">·</span>
                <span className="text-muted-foreground text-[15px]">
                  {formatDistanceToNow(new Date(post.createdAt!), { addSuffix: false })}
                </span>
              </div>

              {post.content && (
                <p className="text-[15px] leading-normal text-foreground whitespace-pre-wrap mt-1 line-clamp-4" onClick={(e) => e.stopPropagation()}>
                  {renderContentWithHashtags(post.content)}
                </p>
              )}

              {((post.images && post.images.length > 0) || (post.videos && post.videos.length > 0)) && (
                <div className="mt-3" onClick={(e) => e.stopPropagation()}>
                  <MediaGrid images={post.images} videos={post.videos} />
                </div>
              )}

              <div className="flex items-center justify-between mt-3 max-w-md" onClick={(e) => e.stopPropagation()}>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleToggleComments}
                  className="h-8 px-0 gap-1.5 text-muted-foreground hover:text-primary hover:bg-transparent group"
                  data-testid={`button-comments-${post.id}`}
                >
                  <MessageCircle className="h-[18px] w-[18px]" />
                  <span className="text-[13px] tabular-nums">{formatCount(post.commentsCount || 0)}</span>
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRepost}
                  disabled={repostMutation.isPending}
                  className={`h-8 px-0 gap-1.5 hover:bg-transparent group ${
                    isPostReposted
                      ? "text-green-500"
                      : "text-muted-foreground hover:text-green-500"
                  }`}
                  data-testid={`button-repost-${post.id}`}
                >
                  <Repeat2 className="h-[18px] w-[18px]" />
                  <span className="text-[13px] tabular-nums">{formatCount(post.repostsCount || 0)}</span>
                </Button>

                <motion.div whileTap={{ scale: 0.9 }}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLike}
                    className={`h-8 px-0 gap-1.5 hover:bg-transparent group ${
                      isPostLiked ? "text-red-500" : "text-muted-foreground hover:text-red-500"
                    }`}
                    data-testid={`button-like-${post.id}`}
                  >
                    <motion.div
                      animate={isPostLiked ? { scale: [1, 1.2, 1] } : {}}
                      transition={{ duration: 0.2 }}
                    >
                      <Heart className={`h-[18px] w-[18px] ${isPostLiked ? "fill-current" : ""}`} />
                    </motion.div>
                    <span className="text-[13px] tabular-nums">{formatCount(post.likesCount || 0)}</span>
                  </Button>
                </motion.div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleBookmark}
                  disabled={bookmarkMutation.isPending}
                  className={`h-8 px-0 gap-1.5 hover:bg-transparent group ${
                    isPostBookmarked
                      ? "text-primary"
                      : "text-muted-foreground hover:text-primary"
                  }`}
                  data-testid={`button-bookmark-${post.id}`}
                >
                  <Bookmark className={`h-[18px] w-[18px] ${isPostBookmarked ? "fill-current" : ""}`} />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleShare}
                  className="h-8 px-0 gap-1.5 text-muted-foreground hover:text-primary hover:bg-transparent group"
                  data-testid={`button-share-${post.id}`}
                >
                  <Share className="h-[18px] w-[18px]" />
                </Button>

                {user && user.id !== post.authorId && (
                  <GiftButton
                    recipientId={post.authorId}
                    recipientName={`${post.author?.firstName || ''} ${post.author?.lastName || ''}`.trim() || 'User'}
                    contentType="post"
                    contentId={post.id}
                    variant="ghost"
                    size="sm"
                    className="h-8 px-0 gap-1.5 text-muted-foreground hover:text-yellow-500 hover:bg-transparent"
                  />
                )}

                {(post.viewsCount ?? 0) > 0 && (
                  <span className="text-[13px] text-muted-foreground tabular-nums flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" />
                    {formatCount(post.viewsCount || 0)}
                  </span>
                )}
              </div>

              <AnimatePresence>
                {expandedComments === post.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="pt-3 mt-3 border-t space-y-3">
                      {comments?.map((comment) => (
                        <motion.div
                          key={comment.id}
                          className="flex gap-2"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                        >
                          <Avatar className="h-8 w-8 flex-shrink-0">
                            <AvatarImage src={comment.author?.profileImageUrl || undefined} />
                            <AvatarFallback className="text-[10px] bg-muted">
                              {getInitials(comment.author?.firstName, comment.author?.lastName)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="bg-muted/50 rounded-2xl rounded-tl-md px-3 py-2">
                              <div className="flex items-center gap-1">
                                <span className="font-semibold text-xs">
                                  {comment.author?.firstName} {comment.author?.lastName}
                                </span>
                                {comment.author?.isVerified && <VerifiedBadge size="sm" />}
                                <span className="text-muted-foreground text-xs">·</span>
                                <span className="text-muted-foreground text-xs">
                                  {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: false })}
                                </span>
                              </div>
                              <p className="text-sm text-foreground/90 mt-0.5">{comment.content}</p>
                            </div>
                          </div>
                        </motion.div>
                      ))}

                      <div className="flex gap-2 items-center pt-1">
                        <Avatar className="h-8 w-8 flex-shrink-0">
                          <AvatarImage src={user?.profileImageUrl || undefined} />
                          <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                            {getInitials(user?.firstName, user?.lastName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 flex gap-2">
                          <Input
                            placeholder="Post your reply"
                            value={commentText[post.id] || ""}
                            onChange={(e) => setCommentText((prev) => ({ ...prev, [post.id]: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && commentText[post.id]?.trim()) {
                                handleComment(post.id, commentText[post.id]);
                              }
                            }}
                            className="h-9 text-sm rounded-full bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/30"
                            data-testid={`input-comment-${post.id}`}
                          />
                          <Button
                            size="icon"
                            onClick={() => {
                              if (commentText[post.id]?.trim()) {
                                handleComment(post.id, commentText[post.id]);
                              }
                            }}
                            disabled={!commentText[post.id]?.trim() || commentMutation.isPending}
                            className="h-9 w-9 rounded-full flex-shrink-0"
                            data-testid={`button-send-comment-${post.id}`}
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.article>
  );
}
