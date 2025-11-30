import { memo, useMemo } from "react";
import { REACTION_OPTIONS, type ReactionWithUser } from "../types";

interface MessageReactionsProps {
  reactions: ReactionWithUser[];
  isOwn: boolean;
  onReactionClick: (reactionId: string) => void;
}

export const MessageReactions = memo(function MessageReactions({ 
  reactions, 
  isOwn,
  onReactionClick
}: MessageReactionsProps) {
  if (!reactions || reactions.length === 0) return null;

  const groupedReactions = useMemo(() => {
    return reactions.reduce((acc, r) => {
      if (!acc[r.reaction]) acc[r.reaction] = [];
      acc[r.reaction].push(r);
      return acc;
    }, {} as Record<string, ReactionWithUser[]>);
  }, [reactions]);

  return (
    <div 
      className={`flex items-center gap-1 mt-1 ${isOwn ? "justify-end" : "justify-start"}`}
      data-testid="container-reactions"
    >
      {Object.entries(groupedReactions).map(([reactionId, users]) => {
        const reactionInfo = REACTION_OPTIONS.find(r => r.id === reactionId);
        if (!reactionInfo) return null;
        const Icon = reactionInfo.icon;
        
        return (
          <button
            key={reactionId}
            onClick={() => onReactionClick(reactionId)}
            className="flex items-center gap-1 bg-muted/80 rounded-full px-2 py-0.5 text-xs hover-elevate"
            data-testid={`reaction-badge-${reactionId}`}
          >
            <Icon className="h-3 w-3" />
            <span>{users.length}</span>
          </button>
        );
      })}
    </div>
  );
});
