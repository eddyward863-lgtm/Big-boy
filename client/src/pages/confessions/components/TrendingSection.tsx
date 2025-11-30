import { Card, CardContent } from "@/components/ui/card";
import { ThumbsUp, MessageCircle, TrendingUp } from "lucide-react";
import { MaskedAvatar } from "./MaskedAvatar";
import { CategoryBadge } from "./CategoryBadge";
import type { Confession } from "@shared/schema";

interface TrendingSectionProps {
  trending: Confession[];
}

export function TrendingSection({ trending }: TrendingSectionProps) {
  if (!trending || trending.length === 0) return null;

  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp className="h-5 w-5 text-purple-500" />
        <h3 className="font-semibold text-foreground">Trending Confessions</h3>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4">
        {trending.slice(0, 5).map((confession) => (
          <Card 
            key={confession.id} 
            className="min-w-[280px] max-w-[280px] bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20"
          >
            <CardContent className="p-3">
              <div className="flex items-center gap-2 mb-2">
                <MaskedAvatar size="sm" />
                <CategoryBadge category={confession.category || "general"} />
              </div>
              <p className="text-sm text-foreground line-clamp-2">{confession.content}</p>
              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <ThumbsUp className="h-3 w-3" />
                  {confession.likesCount || 0}
                </span>
                <span className="flex items-center gap-1">
                  <MessageCircle className="h-3 w-3" />
                  {confession.commentsCount || 0}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
