import { useLocation } from "wouter";
import { Heart, MessageCircle, Eye, BadgeCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatCount } from "../utils";
import type { PostWithAuthor } from "../types";

interface SocialPostCardProps {
  post: PostWithAuthor;
}

export function SocialPostCard({ post }: SocialPostCardProps) {
  const [, setLocation] = useLocation();
  
  return (
    <Card className="mb-3 hover-elevate cursor-pointer" onClick={() => setLocation(`/the-plug`)}>
      <CardContent className="pt-4 pb-3">
        <div className="flex items-start gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={post.author?.profileImageUrl || undefined} />
            <AvatarFallback>
              {post.author?.firstName?.[0] || 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-sm">{post.author?.firstName} {post.author?.lastName}</span>
              {post.author?.isVerified && (
                <BadgeCheck className="h-4 w-4 text-primary" />
              )}
              <span className="text-muted-foreground text-xs">
                @{post.author?.username || post.author?.email?.split("@")[0]}
              </span>
            </div>
            <p className="text-sm mt-1 line-clamp-4">{post.content}</p>
            {post.images && post.images.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                {post.images.slice(0, 4).map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt=""
                    className="w-full h-24 object-cover rounded-md"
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
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {formatCount(post.viewsCount || 0)}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
