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
import { motion } from "framer-motion";
import { 
  ThumbsUp, 
  ThumbsDown, 
  MessageCircle, 
  MoreHorizontal,
  Trash2,
  Flag,
  TrendingUp,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { MaskedAvatar } from "./MaskedAvatar";
import { CategoryBadge } from "./CategoryBadge";
import type { ConfessionWithMeta } from "../types";

interface ConfessionCardProps {
  confession: ConfessionWithMeta;
  onVote: (id: string, type: "like" | "dislike") => void;
  onComment: (id: string) => void;
  onDelete: (id: string) => void;
  onReport: (id: string) => void;
  currentUserId?: string;
}

export function ConfessionCard({ 
  confession, 
  onVote, 
  onComment, 
  onDelete, 
  onReport,
  currentUserId 
}: ConfessionCardProps) {
  const isOwner = confession.authorId === currentUserId;
  const displayName = confession.isAnonymous ? "Anonymous Confessor" : 
    (confession.author ? `${confession.author.firstName} ${confession.author.lastName}` : "Anonymous Confessor");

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

              <div className="flex items-center gap-4 mt-3 pt-2 border-t border-zinc-800/50">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onVote(confession.id, "like")}
                  className={`gap-1.5 text-muted-foreground ${
                    confession.userVote === "like" ? "text-purple-500" : ""
                  }`}
                  data-testid={`button-like-${confession.id}`}
                >
                  <ThumbsUp className={`h-4 w-4 ${confession.userVote === "like" ? "fill-current" : ""}`} />
                  <span>{confession.likesCount || 0}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onVote(confession.id, "dislike")}
                  className={`gap-1.5 text-muted-foreground ${
                    confession.userVote === "dislike" ? "text-red-500" : ""
                  }`}
                  data-testid={`button-dislike-${confession.id}`}
                >
                  <ThumbsDown className={`h-4 w-4 ${confession.userVote === "dislike" ? "fill-current" : ""}`} />
                  <span>{confession.dislikesCount || 0}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onComment(confession.id)}
                  className="gap-1.5 text-muted-foreground"
                  data-testid={`button-comment-${confession.id}`}
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{confession.commentsCount || 0}</span>
                </Button>
                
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
