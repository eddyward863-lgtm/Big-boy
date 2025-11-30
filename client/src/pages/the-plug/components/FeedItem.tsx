import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  MessageCircle,
  Send,
  Trash2,
  Repeat2,
  Share,
  Bookmark,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import type { User } from "@shared/schema";
import type { PostWithAuthor, Comment } from "../types";
import { formatEngagement, getInitials, getUsername, isEKSUPlugAccount } from "../hooks/utils";
import { MediaGrid } from "./MediaGrid";
import { VerifiedBadge, SellerBadge, EKSUPlugBadge } from "./UserBadges";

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
  onLike: (postId: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onShare: (post: PostWithAuthor) => void;
  onComment: (postId: string, content: string) => void;
  onDelete: (postId: string) => void;
  onFollow: (userId: string, isFollowing: boolean) => void;
  trackPostView: (postId: string) => void;
  viewedPostsRef: React.MutableRefObject<Set<string>>;
  likeMutationPending?: boolean;
  repostMutationPending?: boolean;
  bookmarkMutationPending?: boolean;
  commentMutationPending?: boolean;
  followMutationPending?: boolean;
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
  onLike,
  onRepost,
  onBookmark,
  onShare,
  onComment,
  onDelete,
  onFollow,
  trackPostView,
  viewedPostsRef,
  repostMutationPending,
  bookmarkMutationPending,
  commentMutationPending,
  followMutationPending,
}: FeedItemProps) {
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
              {post.content}
            </p>
          )}

          {((post.images && post.images.length > 0) || (post.videos && post.videos.length > 0)) && (
            <div className="mt-3">
              <MediaGrid images={post.images} videos={post.videos} />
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
                  isPostLiked(post)
                    ? "text-red-500"
                    : "text-muted-foreground hover:text-red-500"
                }`}
                data-testid={`button-like-${post.id}`}
              >
                <motion.div
                  animate={isPostLiked(post) ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ duration: 0.2 }}
                >
                  <Heart className={`h-[18px] w-[18px] ${isPostLiked(post) ? "fill-current" : ""}`} />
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

            {(post.viewsCount ?? 0) > 0 && (
              <span className="text-[13px] text-muted-foreground tabular-nums">
                {formatEngagement(post.viewsCount || 0)} views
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
    </motion.article>
  );
}
