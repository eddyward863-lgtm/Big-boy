import { useEffect } from "react";
import { useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  Repeat2,
  Share,
  Bookmark,
  Eye,
  Trash2,
  Check,
  Copy,
  Link2,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { Link } from "wouter";
import { usePostDetail, type CommentSortFilter } from "./hooks/usePostDetail";
import { CommentItem } from "./components/CommentItem";
import { formatEngagement, getInitials, getUsername, isEKSUPlugAccount } from "../the-plug/hooks/utils";
import { MediaGrid } from "../the-plug/components/MediaGrid";
import { VerifiedBadge, SellerBadge, EKSUPlugBadge } from "../the-plug/components/UserBadges";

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

function PostSkeleton() {
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-3">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-48 w-full rounded-xl" />
      <div className="flex gap-4">
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-8 w-16" />
      </div>
    </div>
  );
}

function CommentsSkeleton() {
  return (
    <div className="space-y-4 p-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-20 w-full rounded-2xl" />
            <div className="flex gap-4">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 w-12" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PostDetailPage() {
  const { postId } = useParams<{ postId: string }>();
  
  const {
    user,
    post,
    postLoading,
    postError,
    comments,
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
    handleVotePoll,
    trackPostView,
    isPostLiked,
    isPostReposted,
    isPostBookmarked,
    isUserFollowed,
    isCommentLiked,
    goBack,
    repostMutationPending,
    bookmarkMutationPending,
    commentMutationPending,
    followMutationPending,
  } = usePostDetail(postId!);

  useEffect(() => {
    if (post && postId) {
      trackPostView();
    }
  }, [post, postId, trackPostView]);

  if (postError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">Post not found or has been deleted</p>
          <Button variant="outline" onClick={goBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b">
        <div className="flex items-center gap-4 px-4 h-14">
          <Button
            variant="ghost"
            size="icon"
            onClick={goBack}
            className="rounded-full"
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-bold text-lg">Post</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto">
        {postLoading ? (
          <PostSkeleton />
        ) : post ? (
          <>
            <article className="px-4 pt-4 pb-3" data-testid={`post-detail-${post.id}`}>
              <div className="flex items-start gap-3">
                <Link href={`/profile/${post.authorId}`}>
                  <Avatar className="h-12 w-12 cursor-pointer hover:opacity-80 transition-opacity">
                    <AvatarImage src={post.author?.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary font-medium">
                      {getInitials(post.author?.firstName, post.author?.lastName)}
                    </AvatarFallback>
                  </Avatar>
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1 flex-wrap">
                        <Link href={`/profile/${post.authorId}`}>
                          <span className={`font-bold hover:underline cursor-pointer ${isEKSUPlugAccount(post.author) ? 'text-amber-600 dark:text-amber-400' : ''}`}>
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
                      </div>
                      <span className="text-muted-foreground text-sm">@{getUsername(post.author)}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {post.authorId !== user?.id && !isUserFollowed(post.authorId) && (
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleFollow(post.authorId, false)}
                          disabled={followMutationPending}
                          className="rounded-full font-bold"
                          data-testid={`button-follow-${post.authorId}`}
                        >
                          Follow
                        </Button>
                      )}
                      {post.authorId === user?.id && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={handleDelete}
                          className="rounded-full text-muted-foreground hover:text-destructive"
                          data-testid="button-delete-post"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {post.content && (
                <div className="mt-4">
                  <p className="text-lg leading-relaxed whitespace-pre-wrap">
                    {renderContentWithHashtags(post.content)}
                  </p>
                </div>
              )}

              {((post.images && post.images.length > 0) || (post.videos && post.videos.length > 0)) && (
                <div className="mt-4">
                  <MediaGrid images={post.images} videos={post.videos} />
                </div>
              )}

              {post.poll && (
                <div className="mt-4 p-4 rounded-xl border bg-muted/30">
                  <div className="space-y-2">
                    {post.poll.options.map((option) => {
                      const totalVotes = post.poll!.totalVotes || 0;
                      const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;
                      const isVoted = post.poll!.userVotedOption === option.id;
                      const hasVoted = !!post.poll!.userVotedOption;

                      return (
                        <button
                          key={option.id}
                          onClick={() => !hasVoted && handleVotePoll(option.id)}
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

              <div className="mt-4 py-3 border-y text-sm text-muted-foreground">
                <time dateTime={post.createdAt?.toString()}>
                  {post.createdAt && format(new Date(post.createdAt), "h:mm a · MMM d, yyyy")}
                </time>
                {(post.viewsCount ?? 0) > 0 && (
                  <span className="ml-3 inline-flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    {formatEngagement(post.viewsCount || 0)} views
                  </span>
                )}
              </div>

              <div className="flex items-center justify-around py-2 border-b">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 text-muted-foreground hover:text-primary hover:bg-transparent"
                  data-testid="button-comments-count"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span className="font-medium">{formatEngagement(post.commentsCount || 0)}</span>
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRepost}
                  disabled={repostMutationPending}
                  className={`gap-2 hover:bg-transparent ${
                    isPostReposted()
                      ? "text-green-500"
                      : "text-muted-foreground hover:text-green-500"
                  }`}
                  data-testid="button-repost"
                >
                  <Repeat2 className="h-5 w-5" />
                  <span className="font-medium">{formatEngagement(post.repostsCount || 0)}</span>
                </Button>

                <motion.div whileTap={{ scale: 0.9 }}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLike}
                    className={`gap-2 hover:bg-transparent ${
                      isPostLiked() ? "text-red-500" : "text-muted-foreground hover:text-red-500"
                    }`}
                    data-testid="button-like"
                  >
                    <Heart className={`h-5 w-5 ${isPostLiked() ? "fill-current" : ""}`} />
                    <span className="font-medium">{formatEngagement(post.likesCount || 0)}</span>
                  </Button>
                </motion.div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleBookmark}
                  disabled={bookmarkMutationPending}
                  className={`gap-2 hover:bg-transparent ${
                    isPostBookmarked()
                      ? "text-primary"
                      : "text-muted-foreground hover:text-primary"
                  }`}
                  data-testid="button-bookmark"
                >
                  <Bookmark className={`h-5 w-5 ${isPostBookmarked() ? "fill-current" : ""}`} />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleShare}
                  className="gap-2 text-muted-foreground hover:text-primary hover:bg-transparent"
                  data-testid="button-share"
                >
                  <Share className="h-5 w-5" />
                </Button>
              </div>
            </article>

            <section className="border-b">
              <div className="p-4 flex gap-3">
                <Avatar className="h-10 w-10 flex-shrink-0">
                  <AvatarImage src={user?.profileImageUrl || undefined} />
                  <AvatarFallback className="bg-primary/10 text-primary font-medium text-sm">
                    {getInitials(user?.firstName, user?.lastName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <Textarea
                    placeholder="Post your reply"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="resize-none border-0 text-base focus-visible:ring-0 bg-transparent min-h-[60px]"
                    data-testid="input-comment"
                  />
                  <div className="flex justify-end mt-2">
                    <Button
                      onClick={handleComment}
                      disabled={!commentText.trim() || commentMutationPending}
                      className="rounded-full font-bold px-5"
                      data-testid="button-post-comment"
                    >
                      Reply
                    </Button>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <Tabs value={commentFilter} onValueChange={(v) => setCommentFilter(v as CommentSortFilter)}>
                <div className="px-4 pt-3">
                  <TabsList className="w-full justify-start bg-transparent gap-2 h-auto p-0">
                    <TabsTrigger
                      value="relevant"
                      className="rounded-full px-4 py-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                      data-testid="tab-relevant"
                    >
                      Relevant
                    </TabsTrigger>
                    <TabsTrigger
                      value="recent"
                      className="rounded-full px-4 py-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                      data-testid="tab-recent"
                    >
                      Recent
                    </TabsTrigger>
                    <TabsTrigger
                      value="liked"
                      className="rounded-full px-4 py-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                      data-testid="tab-liked"
                    >
                      Liked
                    </TabsTrigger>
                  </TabsList>
                </div>
              </Tabs>

              <div className="px-4 py-4 space-y-4">
                {commentsLoading ? (
                  <CommentsSkeleton />
                ) : comments.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p className="font-medium">No comments yet</p>
                    <p className="text-sm">Be the first to reply!</p>
                  </div>
                ) : (
                  comments.map((comment) => (
                    <CommentItem
                      key={comment.id}
                      comment={comment}
                      user={user}
                      replyText={replyText}
                      setReplyText={setReplyText}
                      replyingTo={replyingTo}
                      setReplyingTo={setReplyingTo}
                      isCommentLiked={isCommentLiked}
                      onLikeComment={handleLikeComment}
                      onReply={handleReply}
                      commentMutationPending={commentMutationPending}
                    />
                  ))
                )}
              </div>
            </section>
          </>
        ) : null}
      </main>

      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share post</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Button
              variant="outline"
              className="w-full justify-start gap-3"
              onClick={copyPostLink}
              data-testid="button-copy-link"
            >
              <Copy className="h-4 w-4" />
              Copy link
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start gap-3"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: "Check out this post",
                    url: `${window.location.origin}/post/${postId}`,
                  });
                }
                setShareDialogOpen(false);
              }}
              data-testid="button-share-native"
            >
              <Link2 className="h-4 w-4" />
              Share via...
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
