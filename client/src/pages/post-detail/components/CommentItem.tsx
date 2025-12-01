import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, MessageCircle, Send, ChevronDown, ChevronUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import type { User } from "@shared/schema";
import type { CommentWithReplies } from "../hooks/usePostDetail";
import { formatEngagement, getInitials, getUsername } from "../../the-plug/hooks/utils";
import { VerifiedBadge } from "../../the-plug/components/UserBadges";

interface CommentItemProps {
  comment: CommentWithReplies;
  user: User | null | undefined;
  depth?: number;
  replyText: Record<string, string>;
  setReplyText: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  replyingTo: string | null;
  setReplyingTo: (id: string | null) => void;
  isCommentLiked: (commentId: string) => boolean;
  onLikeComment: (commentId: string) => void;
  onReply: (parentId: string) => void;
  commentMutationPending?: boolean;
}

export function CommentItem({
  comment,
  user,
  depth = 0,
  replyText,
  setReplyText,
  replyingTo,
  setReplyingTo,
  isCommentLiked,
  onLikeComment,
  onReply,
  commentMutationPending,
}: CommentItemProps) {
  const [showReplies, setShowReplies] = useState(depth < 2);
  const isLiked = isCommentLiked(comment.id);
  const hasReplies = comment.replies && comment.replies.length > 0;
  const maxDepth = 3;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`${depth > 0 ? "ml-8 mt-3" : ""}`}
      data-testid={`comment-item-${comment.id}`}
    >
      <div className="flex gap-3">
        <Link href={`/profile/${comment.authorId}`}>
          <Avatar className={`${depth === 0 ? "h-10 w-10" : "h-8 w-8"} flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity`}>
            <AvatarImage src={comment.author?.profileImageUrl || undefined} />
            <AvatarFallback className="bg-muted text-muted-foreground text-xs">
              {getInitials(comment.author?.firstName, comment.author?.lastName)}
            </AvatarFallback>
          </Avatar>
        </Link>

        <div className="flex-1 min-w-0">
          <div className="bg-muted/40 rounded-2xl rounded-tl-md px-4 py-2.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Link href={`/profile/${comment.authorId}`}>
                <span className="font-semibold text-sm hover:underline cursor-pointer">
                  {comment.author?.firstName} {comment.author?.lastName}
                </span>
              </Link>
              {comment.author?.isVerified && <VerifiedBadge size="sm" />}
              <span className="text-muted-foreground text-xs">@{getUsername(comment.author)}</span>
              <span className="text-muted-foreground text-xs">·</span>
              <span className="text-muted-foreground text-xs">
                {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: false })}
              </span>
            </div>
            <p className="text-sm text-foreground mt-1 whitespace-pre-wrap">{comment.content}</p>
          </div>

          <div className="flex items-center gap-4 mt-1.5 px-2">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => onLikeComment(comment.id)}
              className={`flex items-center gap-1.5 text-xs transition-colors ${
                isLiked ? "text-red-500" : "text-muted-foreground hover:text-red-500"
              }`}
              data-testid={`button-like-comment-${comment.id}`}
            >
              <Heart className={`h-3.5 w-3.5 ${isLiked ? "fill-current" : ""}`} />
              <span>{formatEngagement(comment.likesCount || 0)}</span>
            </motion.button>

            {depth < maxDepth && (
              <button
                onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
                data-testid={`button-reply-${comment.id}`}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Reply</span>
              </button>
            )}

            {hasReplies && (
              <button
                onClick={() => setShowReplies(!showReplies)}
                className="flex items-center gap-1 text-xs text-primary hover:underline"
                data-testid={`button-toggle-replies-${comment.id}`}
              >
                {showReplies ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    Hide replies
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    Show {comment.replies?.length} {comment.replies?.length === 1 ? "reply" : "replies"}
                  </>
                )}
              </button>
            )}
          </div>

          <AnimatePresence>
            {replyingTo === comment.id && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 flex gap-2 items-center overflow-hidden"
              >
                <Avatar className="h-7 w-7 flex-shrink-0">
                  <AvatarImage src={user?.profileImageUrl || undefined} />
                  <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                    {getInitials(user?.firstName, user?.lastName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 flex gap-2">
                  <Input
                    placeholder={`Reply to ${comment.author?.firstName}...`}
                    value={replyText[comment.id] || ""}
                    onChange={(e) => setReplyText(prev => ({ ...prev, [comment.id]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && replyText[comment.id]?.trim()) {
                        onReply(comment.id);
                      }
                    }}
                    className="h-8 text-sm rounded-full bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/30"
                    data-testid={`input-reply-${comment.id}`}
                  />
                  <Button
                    size="icon"
                    onClick={() => onReply(comment.id)}
                    disabled={!replyText[comment.id]?.trim() || commentMutationPending}
                    className="h-8 w-8 rounded-full flex-shrink-0"
                    data-testid={`button-send-reply-${comment.id}`}
                  >
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showReplies && hasReplies && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                {comment.replies?.map((reply) => (
                  <CommentItem
                    key={reply.id}
                    comment={reply}
                    user={user}
                    depth={depth + 1}
                    replyText={replyText}
                    setReplyText={setReplyText}
                    replyingTo={replyingTo}
                    setReplyingTo={setReplyingTo}
                    isCommentLiked={isCommentLiked}
                    onLikeComment={onLikeComment}
                    onReply={onReply}
                    commentMutationPending={commentMutationPending}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
