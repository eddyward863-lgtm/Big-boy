import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Send } from "lucide-react";
import { VerifiedBadge } from "./UserBadges";
import { getInitials } from "../utils";
import type { Comment } from "../types";
import type { User } from "@shared/schema";

type CommentSectionProps = {
  isExpanded: boolean;
  comments: Comment[] | undefined;
  currentUser: User | null;
  postId: string;
  commentText: string;
  onCommentTextChange: (text: string) => void;
  onSubmitComment: () => void;
  isSubmitting: boolean;
};

export function CommentSection({
  isExpanded,
  comments,
  currentUser,
  postId,
  commentText,
  onCommentTextChange,
  onSubmitComment,
  isSubmitting,
}: CommentSectionProps) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && commentText.trim()) {
      onSubmitComment();
    }
  };

  return (
    <AnimatePresence>
      {isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <Separator className="my-3" />
          <div className="space-y-3">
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
                <AvatarImage src={currentUser?.profileImageUrl || undefined} />
                <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                  {getInitials(currentUser?.firstName, currentUser?.lastName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 flex gap-2">
                <Input
                  placeholder="Post your reply"
                  value={commentText}
                  onChange={(e) => onCommentTextChange(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="h-9 text-sm rounded-full bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/30"
                  data-testid={`input-comment-${postId}`}
                />
                <Button
                  size="icon"
                  onClick={onSubmitComment}
                  disabled={!commentText.trim() || isSubmitting}
                  className="h-9 w-9 rounded-full flex-shrink-0"
                  data-testid={`button-send-comment-${postId}`}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
