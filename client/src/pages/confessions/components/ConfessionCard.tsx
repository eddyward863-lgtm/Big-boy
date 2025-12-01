import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ThumbsUp, 
  ThumbsDown, 
  MessageCircle, 
  MoreHorizontal,
  Trash2,
  Flag,
  TrendingUp,
  Heart,
  Flame,
  Laugh,
  Droplet,
  Brain,
  HandMetal,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { MaskedAvatar } from "./MaskedAvatar";
import { CategoryBadge } from "./CategoryBadge";
import { REACTIONS, REACTION_COLORS, MOODS, MOOD_COLORS } from "../constants";
import type { ConfessionWithMeta, ReactionType } from "../types";

interface ConfessionCardProps {
  confession: ConfessionWithMeta;
  onVote: (id: string, type: "like" | "dislike") => void;
  onComment: (id: string) => void;
  onDelete: (id: string) => void;
  onReport: (id: string) => void;
  onReact?: (id: string, reactionType: ReactionType) => void;
  currentUserId?: string;
}

const REACTION_ICONS: Record<ReactionType, React.ComponentType<{ className?: string }>> = {
  heart: Heart,
  fire: Flame,
  laugh: Laugh,
  cry: Droplet,
  mindblown: Brain,
  clap: HandMetal,
};

export function ConfessionCard({ 
  confession, 
  onVote, 
  onComment, 
  onDelete, 
  onReport,
  onReact,
  currentUserId 
}: ConfessionCardProps) {
  const isOwner = confession.authorId === currentUserId;
  const displayName = confession.isAnonymous ? "Anonymous Confessor" : 
    (confession.author ? `${confession.author.firstName} ${confession.author.lastName}` : "Anonymous Confessor");
  
  const moodItem = confession.mood ? MOODS.find(m => m.value === confession.mood) : null;
  const MoodIcon = moodItem?.icon;
  const userReactions = confession.userReactions || [];
  const reactions = confession.reactions || { heart: 0, fire: 0, laugh: 0, cry: 0, mindblown: 0, clap: 0 };
  const totalReactions = Object.values(reactions).reduce((sum, count) => sum + count, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="bg-zinc-900/50 dark:bg-zinc-900/50 border-zinc-800/50 dark:border-zinc-800/50 overflow-visible">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            {confession.isAnonymous ? (
              <MaskedAvatar />
            ) : (
              <Avatar className="h-10 w-10">
                <AvatarImage src={confession.author?.profileImageUrl || undefined} />
                <AvatarFallback className="bg-purple-500/20 text-purple-600">
                  {displayName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-foreground text-sm">
                  {displayName}
                </span>
                <CategoryBadge category={confession.category || "general"} />
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(confession.createdAt!), { addSuffix: true })}
                </span>
                {confession.isTrending && (
                  <Badge variant="secondary" className="text-xs bg-purple-500/20 text-purple-400 border-purple-500/30">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    Trending
                  </Badge>
                )}
              </div>
              
              <p className="mt-2 text-foreground whitespace-pre-wrap break-words text-sm leading-relaxed">
                {confession.content}
              </p>
              
              {MoodIcon && (
                <div className="flex items-center gap-1.5 mt-2">
                  <MoodIcon className={`h-4 w-4 ${MOOD_COLORS[confession.mood!] || "text-muted-foreground"}`} />
                  <span className={`text-xs ${MOOD_COLORS[confession.mood!] || "text-muted-foreground"}`}>
                    Feeling {moodItem?.label}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-1 mt-3 pt-2 border-t border-zinc-800/50 flex-wrap">
                <div className="flex items-center gap-0.5 mr-2">
                  {REACTIONS.map((reaction) => {
                    const Icon = REACTION_ICONS[reaction.value];
                    const isActive = userReactions.includes(reaction.value);
                    const count = reactions[reaction.value] || 0;
                    return (
                      <motion.div key={reaction.value}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onReact?.(confession.id, reaction.value)}
                          className={`gap-0.5 px-1.5 ${
                            isActive ? REACTION_COLORS[reaction.value] : "text-muted-foreground"
                          }`}
                          data-testid={`button-react-${reaction.value}-${confession.id}`}
                        >
                          <motion.div
                            whileTap={{ scale: 1.4 }}
                            animate={isActive ? { scale: [1, 1.3, 1] } : {}}
                            transition={{ duration: 0.2 }}
                          >
                            <Icon className={`h-4 w-4 ${isActive ? "fill-current" : ""}`} />
                          </motion.div>
                          {count > 0 && <span className="text-xs">{count}</span>}
                        </Button>
                      </motion.div>
                    );
                  })}
                </div>
                
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onVote(confession.id, "like")}
                    className={`gap-1 px-2 ${
                      confession.userVote === "like" ? "text-purple-500" : "text-muted-foreground"
                    }`}
                    data-testid={`button-like-${confession.id}`}
                  >
                    <ThumbsUp className={`h-4 w-4 ${confession.userVote === "like" ? "fill-current" : ""}`} />
                    <span className="text-xs">{confession.likesCount || 0}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onVote(confession.id, "dislike")}
                    className={`gap-1 px-2 ${
                      confession.userVote === "dislike" ? "text-red-500" : "text-muted-foreground"
                    }`}
                    data-testid={`button-dislike-${confession.id}`}
                  >
                    <ThumbsDown className={`h-4 w-4 ${confession.userVote === "dislike" ? "fill-current" : ""}`} />
                    <span className="text-xs">{confession.dislikesCount || 0}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onComment(confession.id)}
                    className="gap-1 px-2 text-muted-foreground"
                    data-testid={`button-comment-${confession.id}`}
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span className="text-xs">{confession.commentsCount || 0}</span>
                  </Button>
                </div>
                
                <div className="ml-auto">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {isOwner && (
                        <DropdownMenuItem 
                          onClick={() => onDelete(confession.id)}
                          className="text-destructive"
                          data-testid={`button-delete-${confession.id}`}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      )}
                      {!isOwner && (
                        <DropdownMenuItem 
                          onClick={() => onReport(confession.id)}
                          data-testid={`button-report-${confession.id}`}
                        >
                          <Flag className="h-4 w-4 mr-2" />
                          Report
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
