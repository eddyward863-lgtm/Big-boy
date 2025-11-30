import { Pin, Heart, MessageCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCount } from "../utils";
import type { PostWithAuthor } from "../types";

interface PinnedPostCardProps {
  post: PostWithAuthor;
}

export function PinnedPostCard({ post }: PinnedPostCardProps) {
  return (
    <Card className="mb-3 border-l-2 border-l-primary/50">
      <CardContent className="pt-4 pb-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
          <Pin className="h-3 w-3" />
          <span>Pinned</span>
        </div>
        <p className="text-sm line-clamp-3">{post.content}</p>
        {post.images && post.images.length > 0 && (
          <div className="flex gap-2 mt-2">
            {post.images.slice(0, 4).map((img, i) => (
              <img
                key={i}
                src={img}
                alt=""
                className="h-16 w-16 object-cover rounded-md"
                loading="lazy"
              />
            ))}
          </div>
        )}
        <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Heart className="h-3 w-3" />
            {formatCount(post.likesCount || 0)}
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle className="h-3 w-3" />
            {formatCount(post.commentsCount || 0)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
