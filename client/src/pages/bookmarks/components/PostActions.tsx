import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Repeat2, Bookmark } from "lucide-react";
import { formatEngagement } from "../utils";

type PostActionsProps = {
  postId: string;
  commentsCount: number;
  repostsCount: number;
  likesCount: number;
  isLiked: boolean;
  isReposted: boolean;
  onToggleComments: () => void;
  onLike: () => void;
  onRepost: () => void;
  onUnbookmark: () => void;
  isLiking: boolean;
  isReposting: boolean;
  isUnbookmarking: boolean;
};

export function PostActions({
  postId,
  commentsCount,
  repostsCount,
  likesCount,
  isLiked,
  isReposted,
  onToggleComments,
  onLike,
  onRepost,
  onUnbookmark,
  isLiking,
  isReposting,
  isUnbookmarking,
}: PostActionsProps) {
  return (
    <div className="flex items-center justify-between mt-3 -ml-2">
      <Button
        variant="ghost"
        size="sm"
        onClick={onToggleComments}
        className="h-8 px-2 gap-1 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 group"
        data-testid={`button-comments-${postId}`}
      >
        <MessageCircle className="h-[18px] w-[18px] group-hover:text-primary" />
        <span className="text-sm tabular-nums">{formatEngagement(commentsCount)}</span>
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={onRepost}
        disabled={isReposting}
        className={`h-8 px-2 gap-1 rounded-full group ${
          isReposted
            ? "text-green-500"
            : "text-muted-foreground hover:text-green-500 hover:bg-green-500/10"
        }`}
        data-testid={`button-repost-${postId}`}
      >
        <Repeat2 className={`h-[18px] w-[18px] ${isReposted ? "text-green-500" : "group-hover:text-green-500"}`} />
        <span className="text-sm tabular-nums">{formatEngagement(repostsCount)}</span>
      </Button>

      <motion.div whileTap={{ scale: 0.9 }}>
        <Button
          variant="ghost"
          size="sm"
          onClick={onLike}
          disabled={isLiking}
          className={`h-8 px-2 gap-1 rounded-full group ${
            isLiked 
              ? "text-red-500" 
              : "text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
          }`}
          data-testid={`button-like-${postId}`}
        >
          <motion.div
            animate={isLiked ? { scale: [1, 1.2, 1] } : {}}
            transition={{ duration: 0.2 }}
          >
            <Heart className={`h-[18px] w-[18px] ${isLiked ? "fill-current" : "group-hover:text-red-500"}`} />
          </motion.div>
          <span className="text-sm tabular-nums">{formatEngagement(likesCount)}</span>
        </Button>
      </motion.div>

      <Button
        variant="ghost"
        size="sm"
        onClick={onUnbookmark}
        disabled={isUnbookmarking}
        className="h-8 px-2 gap-1 rounded-full group text-primary"
        data-testid={`button-bookmark-action-${postId}`}
      >
        <Bookmark className="h-[18px] w-[18px] fill-current" />
      </Button>
    </div>
  );
}
