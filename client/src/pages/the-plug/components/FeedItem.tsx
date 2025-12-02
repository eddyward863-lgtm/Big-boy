import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  MessageCircle,
  Send,
  Trash2,
  Repeat2,
  Share,
  Bookmark,
  Eye,
  Check,
  Gift,
  Loader2,
  PartyPopper,
  HandHeart,
  Sparkles,
  Crown,
  X,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import type { User } from "@shared/schema";
import type { PostWithAuthor, Comment } from "../types";
import type { ReactionType } from "../constants";
import { formatEngagement, getInitials, getUsername, isEKSUPlugAccount } from "../hooks/utils";
import { MediaGrid } from "./MediaGrid";
import { VerifiedBadge, SellerBadge, EKSUPlugBadge } from "./UserBadges";
import { useGiftItems, useSendGift, useTokenWallet, type GiftItem } from "@/pages/tokens/hooks/useTokens";
import { useToast } from "@/hooks/use-toast";

const GIFT_CATEGORIES = [
  { id: "all", label: "All", icon: Gift },
  { id: "love", label: "Love", icon: Heart },
  { id: "celebration", label: "Celebration", icon: PartyPopper },
  { id: "support", label: "Support", icon: HandHeart },
  { id: "fun", label: "Fun", icon: Sparkles },
  { id: "premium", label: "Premium", icon: Crown },
];

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "love": return <Heart className="h-3 w-3" />;
    case "celebration": return <PartyPopper className="h-3 w-3" />;
    case "support": return <HandHeart className="h-3 w-3" />;
    case "fun": return <Sparkles className="h-3 w-3" />;
    case "premium": return <Crown className="h-3 w-3" />;
    default: return <Gift className="h-3 w-3" />;
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case "love": return "bg-pink-500/10 text-pink-500";
    case "celebration": return "bg-amber-500/10 text-amber-500";
    case "support": return "bg-blue-500/10 text-blue-500";
    case "fun": return "bg-green-500/10 text-green-500";
    case "premium": return "bg-purple-500/10 text-purple-500";
    default: return "bg-muted text-muted-foreground";
  }
};

interface FeedItemProps {
  post: PostWithAuthor;
  user: User | null | undefined;
  comments: Comment[] | undefined;
  expandedComments: string | null;
  setExpandedComments: (id: string | null) => void;
  commentText: Record<string, string>;
  setCommentText: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  isPostLiked: (post: PostWithAuthor) => boolean | undefined;
  isPostReposted: (post: PostWithAuthor) => boolean | undefined;
  isPostBookmarked: (post: PostWithAuthor) => boolean | undefined;
  isUserFollowed: (authorId: string, post: PostWithAuthor) => boolean | undefined;
  getPostReaction: (post: PostWithAuthor) => ReactionType | undefined;
  onLike: (postId: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onShare: (post: PostWithAuthor) => void;
  onComment: (postId: string, content: string) => void;
  onDelete: (postId: string) => void;
  onFollow: (userId: string, isFollowing: boolean) => void;
  onReact: (postId: string, reactionType: ReactionType) => void;
  onVotePoll: (postId: string, optionId: string) => void;
  trackPostView: (postId: string) => void;
  viewedPostsRef: React.MutableRefObject<Set<string>>;
  likeMutationPending?: boolean;
  repostMutationPending?: boolean;
  bookmarkMutationPending?: boolean;
  commentMutationPending?: boolean;
  followMutationPending?: boolean;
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

export function FeedItem({
  post,
  user,
  comments,
  expandedComments,
  setExpandedComments,
  commentText,
  setCommentText,
  isPostLiked,
  isPostReposted,
  isPostBookmarked,
  isUserFollowed,
  getPostReaction,
  onLike,
  onRepost,
  onBookmark,
  onShare,
  onComment,
  onDelete,
  onFollow,
  onReact,
  onVotePoll,
  trackPostView,
  viewedPostsRef,
  repostMutationPending,
  bookmarkMutationPending,
  commentMutationPending,
  followMutationPending,
}: FeedItemProps) {
  const liked = isPostLiked(post);
  const { toast } = useToast();
  
  const [giftDialogOpen, setGiftDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedGift, setSelectedGift] = useState<GiftItem | null>(null);
  const [giftMessage, setGiftMessage] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);

  const { data: gifts, isLoading: giftsLoading } = useGiftItems();
  const { data: wallet } = useTokenWallet();
  const sendGiftMutation = useSendGift();

  const filteredGifts = useMemo(() => {
    if (!gifts) return [];
    if (selectedCategory === "all") return gifts.filter(g => g.isActive);
    return gifts.filter(g => g.category === selectedCategory && g.isActive);
  }, [gifts, selectedCategory]);

  const hasEnoughBalance = wallet && selectedGift ? wallet.balance >= selectedGift.price : false;

  const handleOpenGiftDialog = () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Login Required",
        description: "Please login to send gifts",
      });
      return;
    }
    if (post.authorId === user.id) {
      toast({
        variant: "destructive",
        title: "Cannot Send Gift",
        description: "You cannot send a gift to yourself",
      });
      return;
    }
    setGiftDialogOpen(true);
  };

  const handleCloseGiftDialog = () => {
    setGiftDialogOpen(false);
    setSelectedGift(null);
    setGiftMessage("");
    setIsAnonymous(false);
    setSelectedCategory("all");
  };

  const handleSendGift = async () => {
    if (!selectedGift || !post.author) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please select a gift",
      });
      return;
    }

    if (!hasEnoughBalance) {
      toast({
        variant: "destructive",
        title: "Insufficient Tokens",
        description: `You need ${selectedGift.price.toLocaleString()} tokens but only have ${(wallet?.balance || 0).toLocaleString()}`,
      });
      return;
    }

    try {
      await sendGiftMutation.mutateAsync({
        recipientId: post.authorId,
        giftItemId: selectedGift.id,
        message: giftMessage.trim() || undefined,
        isAnonymous,
      });

      toast({
        title: "Gift Sent!",
        description: `You sent a ${selectedGift.name} to ${post.author.firstName}${isAnonymous ? " anonymously" : ""}`,
      });

      handleCloseGiftDialog();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Failed to Send Gift",
        description: error.message || "Please try again later",
      });
    }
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
      className="px-4 py-3 hover:bg-muted/30 transition-colors"
      data-testid={`post-card-${post.id}`}
    >
      <div className="flex gap-3">
        <Link href={`/profile/${post.authorId}`}>
          <Avatar className="h-10 w-10 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity">
            <AvatarImage src={post.author?.profileImageUrl || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary font-medium text-sm">
              {getInitials(post.author?.firstName, post.author?.lastName)}
            </AvatarFallback>
          </Avatar>
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 flex-wrap">
            <Link href={`/profile/${post.authorId}`}>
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
            {post.authorId !== user?.id && !isUserFollowed(post.authorId, post) && (
              <>
                <span className="text-muted-foreground text-[15px]">·</span>
                <button
                  onClick={() => onFollow(post.authorId, false)}
                  disabled={followMutationPending}
                  className="text-primary font-bold text-[15px] hover:underline"
                  data-testid={`button-follow-${post.authorId}`}
                >
                  Follow
                </button>
              </>
            )}
            {post.authorId === user?.id && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(post.id)}
                className="h-6 w-6 ml-auto text-muted-foreground hover:text-destructive rounded-full"
                data-testid={`button-delete-${post.id}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>

          {post.content && (
            <p className="text-[15px] leading-normal text-foreground whitespace-pre-wrap mt-0.5">
              {renderContentWithHashtags(post.content)}
            </p>
          )}

          {((post.images && post.images.length > 0) || (post.videos && post.videos.length > 0)) && (
            <div className="mt-3">
              <MediaGrid images={post.images} videos={post.videos} />
            </div>
          )}

          {post.poll && (
            <div className="mt-3 p-4 rounded-xl border bg-muted/30">
              <div className="space-y-2">
                {post.poll.options.map((option) => {
                  const totalVotes = post.poll!.totalVotes || 0;
                  const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
                  const isVoted = post.poll!.userVotedOption === option.id;
                  const hasVoted = !!post.poll!.userVotedOption;

                  return (
                    <button
                      key={option.id}
                      onClick={() => !hasVoted && onVotePoll(post.id, option.id)}
                      disabled={hasVoted}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        isVoted 
                          ? 'border-primary bg-primary/10' 
                          : hasVoted 
                            ? 'border-transparent bg-muted/50' 
                            : 'border-border hover:border-primary/50 hover:bg-muted/50'
                      }`}
                      data-testid={`poll-option-${option.id}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium flex items-center gap-2">
                          {option.text}
                          {isVoted && <Check className="h-4 w-4 text-primary" />}
                        </span>
                        {hasVoted && (
                          <span className="text-sm text-muted-foreground">
                            {percentage.toFixed(0)}%
                          </span>
                        )}
                      </div>
                      {hasVoted && (
                        <Progress value={percentage} className="h-1.5" />
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 text-xs text-muted-foreground flex items-center gap-2">
                <span>{post.poll.totalVotes || 0} votes</span>
                {post.poll.endsAt && (
                  <>
                    <span>·</span>
                    <span>Ends {formatDistanceToNow(new Date(post.poll.endsAt), { addSuffix: true })}</span>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mt-3 max-w-md">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpandedComments(expandedComments === post.id ? null : post.id)}
              className="h-8 px-0 gap-1.5 text-muted-foreground hover:text-primary hover:bg-transparent group"
              data-testid={`button-comments-${post.id}`}
            >
              <MessageCircle className="h-[18px] w-[18px]" />
              <span className="text-[13px] tabular-nums">{formatEngagement(post.commentsCount || 0)}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRepost(post.id)}
              disabled={repostMutationPending}
              className={`h-8 px-0 gap-1.5 hover:bg-transparent group ${
                isPostReposted(post)
                  ? "text-green-500"
                  : "text-muted-foreground hover:text-green-500"
              }`}
              data-testid={`button-repost-${post.id}`}
            >
              <Repeat2 className="h-[18px] w-[18px]" />
              <span className="text-[13px] tabular-nums">{formatEngagement(post.repostsCount || 0)}</span>
            </Button>

            <motion.div whileTap={{ scale: 0.9 }}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onLike(post.id)}
                className={`h-8 px-0 gap-1.5 hover:bg-transparent group ${
                  liked ? "text-red-500" : "text-muted-foreground hover:text-red-500"
                }`}
                data-testid={`button-like-${post.id}`}
              >
                <motion.div
                  animate={liked ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ duration: 0.2 }}
                >
                  <Heart className={`h-[18px] w-[18px] ${liked ? "fill-current" : ""}`} />
                </motion.div>
                <span className="text-[13px] tabular-nums">{formatEngagement(post.likesCount || 0)}</span>
              </Button>
            </motion.div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => onBookmark(post.id)}
              disabled={bookmarkMutationPending}
              className={`h-8 px-0 gap-1.5 hover:bg-transparent group ${
                isPostBookmarked(post)
                  ? "text-primary"
                  : "text-muted-foreground hover:text-primary"
              }`}
              data-testid={`button-bookmark-${post.id}`}
            >
              <Bookmark className={`h-[18px] w-[18px] ${isPostBookmarked(post) ? "fill-current" : ""}`} />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => onShare(post)}
              className="h-8 px-0 gap-1.5 text-muted-foreground hover:text-primary hover:bg-transparent group"
              data-testid={`button-share-${post.id}`}
            >
              <Share className="h-[18px] w-[18px]" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleOpenGiftDialog}
              className="h-8 px-0 gap-1.5 text-muted-foreground hover:text-pink-500 hover:bg-transparent group"
              data-testid={`button-gift-${post.id}`}
            >
              <Gift className="h-[18px] w-[18px]" />
            </Button>

            {(post.viewsCount ?? 0) > 0 && (
              <span className="text-[13px] text-muted-foreground tabular-nums flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                {formatEngagement(post.viewsCount || 0)}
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
                            onComment(post.id, commentText[post.id]);
                          }
                        }}
                        className="h-9 text-sm rounded-full bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/30"
                        data-testid={`input-comment-${post.id}`}
                      />
                      <Button
                        size="icon"
                        onClick={() => {
                          if (commentText[post.id]?.trim()) {
                            onComment(post.id, commentText[post.id]);
                          }
                        }}
                        disabled={!commentText[post.id]?.trim() || commentMutationPending}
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

      <Dialog open={giftDialogOpen} onOpenChange={setGiftDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto" data-testid={`dialog-send-gift-${post.id}`}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-pink-500" />
              Send a Gift
            </DialogTitle>
            <DialogDescription>
              Send a gift to {post.author?.firstName} {post.author?.lastName}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30">
              <Avatar className="h-10 w-10">
                <AvatarImage src={post.author?.profileImageUrl || undefined} />
                <AvatarFallback>
                  {getInitials(post.author?.firstName, post.author?.lastName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-medium">
                  {post.author?.firstName} {post.author?.lastName}
                </p>
                <p className="text-xs text-muted-foreground">
                  @{getUsername(post.author)}
                </p>
              </div>
            </div>

            <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
              <TabsList className="w-full flex-wrap h-auto gap-1 p-1">
                {GIFT_CATEGORIES.map((cat) => (
                  <TabsTrigger
                    key={cat.id}
                    value={cat.id}
                    className="text-xs gap-1"
                    data-testid={`gift-tab-category-${cat.id}`}
                  >
                    <cat.icon className="h-3 w-3" />
                    {cat.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <div>
              <Label className="mb-2 block text-sm">Select a Gift</Label>
              {giftsLoading ? (
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <Skeleton key={i} className="h-24" />
                  ))}
                </div>
              ) : (
                <ScrollArea className="h-[160px]">
                  <div className="grid grid-cols-3 gap-2">
                    {filteredGifts.map((gift) => (
                      <button
                        key={gift.id}
                        onClick={() => setSelectedGift(gift)}
                        className={`p-3 rounded-lg border text-center transition-all ${
                          selectedGift?.id === gift.id
                            ? "border-primary bg-primary/10 ring-2 ring-primary"
                            : "border-border hover:bg-muted/50"
                        }`}
                        data-testid={`gift-item-select-${gift.id}`}
                      >
                        <div className="text-2xl mb-1">{gift.icon}</div>
                        <p className="text-xs font-medium truncate">{gift.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {gift.price.toLocaleString()} tokens
                        </p>
                        <Badge
                          variant="secondary"
                          className={`mt-1 text-[10px] ${getCategoryColor(gift.category)}`}
                        >
                          {getCategoryIcon(gift.category)}
                          <span className="ml-1 capitalize">{gift.category}</span>
                        </Badge>
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="gift-message" className="text-sm">
                Message <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="gift-message"
                placeholder="Add a personal message..."
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value.slice(0, 200))}
                className="resize-none"
                rows={2}
                data-testid="input-gift-message"
              />
              <p className="text-xs text-muted-foreground text-right">
                {giftMessage.length}/200
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="anonymous-gift"
                checked={isAnonymous}
                onCheckedChange={(checked) => setIsAnonymous(checked as boolean)}
                data-testid="checkbox-gift-anonymous"
              />
              <Label htmlFor="anonymous-gift" className="text-sm cursor-pointer">
                Send anonymously
              </Label>
            </div>

            {selectedGift && (
              <div className="bg-muted/50 rounded-lg p-3 space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Gift Price</span>
                  <span className="font-medium">{selectedGift.price.toLocaleString()} tokens</span>
                </div>
                {wallet && (
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Your Balance</span>
                    <span className={hasEnoughBalance ? "text-green-600" : "text-destructive"}>
                      {wallet.balance.toLocaleString()} tokens
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleCloseGiftDialog}
                className="flex-1"
                data-testid="button-cancel-gift"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSendGift}
                disabled={!selectedGift || !hasEnoughBalance || sendGiftMutation.isPending}
                className="flex-1"
                data-testid="button-confirm-send-gift"
              >
                {sendGiftMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Send Gift
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </motion.article>
  );
}
