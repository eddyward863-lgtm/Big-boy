import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { MaskedAvatar } from "./MaskedAvatar";
import type { CommentWithAuthor } from "../types";

interface CommentItemProps {
  comment: CommentWithAuthor;
}

export function CommentItem({ comment }: CommentItemProps) {
  const displayName = comment.isAnonymous ? "Anonymous" : 
    (comment.author ? `${comment.author.firstName} ${comment.author.lastName}` : "Anonymous");

  return (
    <div className="flex items-start gap-3 py-3 border-b border-zinc-800/30 last:border-b-0">
      {comment.isAnonymous ? (
        <MaskedAvatar size="sm" />
      ) : (
        <Avatar className="h-8 w-8">
          <AvatarImage src={comment.author?.profileImageUrl || undefined} />
          <AvatarFallback className="bg-purple-500/20 text-purple-600 text-xs">
            {displayName.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm text-foreground">{displayName}</span>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(comment.createdAt!), { addSuffix: true })}
          </span>
        </div>
        <p className="text-sm text-foreground mt-1">{comment.content}</p>
      </div>
    </div>
  );
}
