import { useState } from "react";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { BookmarkX } from "lucide-react";
import { MediaGrid } from "./MediaGrid";
import { VerifiedBadge, SellerBadge, EKSUPlugBadge } from "./UserBadges";
import { PostActions } from "./PostActions";
import { CommentSection } from "./CommentSection";
import { getInitials, isEKSUPlugAccount } from "../utils";
import { useBookmarkComments } from "../hooks";
import type { BookmarkWithPost, Comment, CommentTextState } from "../types";
import type { User } from "@shared/schema";

type BookmarkCardProps = {
  bookmark: BookmarkWithPost;
  currentUser: User | null;
  isLiked: boolean;
  isReposted: boolean;
  commentText: CommentTextState;
  onCommentTextChange: (postId: string, text: string) => void;
  onLike: (postId: string) => void;
  onRepost: (postId: string) => void;
  onUnbookmark: (postId: string) => void;
  onComment: (postId: string, content: string) => void;
  isUnbookmarking: boolean;
  isLiking: boolean;
  isReposting: boolean;
  isCommenting: boolean;
};

export function BookmarkCard({
  bookmark,
  currentUser,
  isLiked,
  isReposted,
  commentText,
  onCommentTextChange,
  onLike,
  onRepost,
  onUnbookmark,
  onComment,
  isUnbookmarking,
  isLiking,
  isReposting,
  isCommenting,
}: BookmarkCardProps) {
  const [expandedComments, setExpandedComments] = useState(false);
  const { post, author } = bookmark;
  
  const { data: comments } = useBookmarkComments(expandedComments ? post.id : null);

  const handleSubmitComment = () => {
    const text = commentText[post.id];
    if (text?.trim()) {
      onComment(post.id, text);
      onCommentTextChange(post.id, "");
    }
  };

  return (
    <motion.article
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1 }
      }}
      transition={{ duration: 0.2 }}
      className="py-4"
      data-testid={`bookmark-card-${bookmark.id}`}
    >
      <div className="flex gap-3">
        <Link href={`/profile/${post.authorId}`}>
          <Avatar className="h-10 w-10 flex-shrink-0 cursor-pointer hover:opacity-90 transition-opacity">
            <AvatarImage src={author?.profileImageUrl || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary font-medium text-sm">
              {getInitials(author?.firstName, author?.lastName)}
            </AvatarFallback>
          </Avatar>
        </Link>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1 flex-wrap min-w-0">
              <Link href={`/profile/${post.authorId}`}>
                <span className={`font-bold text-sm hover:underline cursor-pointer truncate ${isEKSUPlugAccount(author) ? 'text-amber-600 dark:text-amber-400' : ''}`}>
                  {author?.firstName} {author?.lastName}
                </span>
              </Link>
              {isEKSUPlugAccount(author) ? (
                <EKSUPlugBadge />
              ) : author?.isVerified ? (
                <VerifiedBadge />
              ) : null}
              {author?.role === "seller" && !isEKSUPlugAccount(author) && (
                <SellerBadge />
              )}
              <span className="text-muted-foreground text-sm">·</span>
              <span className="text-muted-foreground text-sm">
                {post.createdAt && formatDistanceToNow(new Date(post.createdAt), { addSuffix: false })}
              </span>
            </div>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onUnbookmark(post.id)}
              disabled={isUnbookmarking}
              className="h-8 w-8 text-muted-foreground hover:text-destructive rounded-full flex-shrink-0"
              data-testid={`button-unbookmark-${post.id}`}
            >
              <BookmarkX className="h-4 w-4" />
            </Button>
          </div>

          {post.content && (
            <p className="text-[15px] leading-relaxed text-foreground whitespace-pre-wrap mt-1 mb-3">
              {post.content}
            </p>
          )}

          {((post.images && post.images.length > 0) || (post.videos && post.videos.length > 0)) && (
            <div className="mt-3 mb-3">
              <MediaGrid images={post.images} videos={post.videos} />
            </div>
          )}

          <PostActions
            postId={post.id}
            commentsCount={post.commentsCount || 0}
            repostsCount={post.repostsCount || 0}
            likesCount={post.likesCount || 0}
            isLiked={isLiked}
            isReposted={isReposted}
            onToggleComments={() => setExpandedComments(!expandedComments)}
            onLike={() => onLike(post.id)}
            onRepost={() => onRepost(post.id)}
            onUnbookmark={() => onUnbookmark(post.id)}
            isLiking={isLiking}
            isReposting={isReposting}
            isUnbookmarking={isUnbookmarking}
          />

          <CommentSection
            isExpanded={expandedComments}
            comments={comments}
            currentUser={currentUser}
            postId={post.id}
            commentText={commentText[post.id] || ""}
            onCommentTextChange={(text) => onCommentTextChange(post.id, text)}
            onSubmitComment={handleSubmitComment}
            isSubmitting={isCommenting}
          />
        </div>
      </div>
    </motion.article>
  );
}
