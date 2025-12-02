import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Heart, MessageCircle, Pin, Gift } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { PostWithAuthor, CommunityWithOwner } from "../types";
import { GiftButton } from "@/components/features/GiftModal";

interface PostCardProps {
  post: PostWithAuthor;
  community: CommunityWithOwner;
  onLike: (postId: string) => void;
  onComment: (postId: string) => void;
  currentUserId?: string;
}

export function PostCard({
  post,
  community,
  onLike,
  onComment,
  currentUserId,
}: PostCardProps) {
  const authorName = post.author 
    ? `${post.author.firstName} ${post.author.lastName}` 
    : "Unknown User";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-visible" data-testid={`card-post-${post.id}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={post.author?.profileImageUrl || undefined} />
              <AvatarFallback className="bg-primary/20 text-primary">
                {authorName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-foreground text-sm">
                  {authorName}
                </span>
                {post.isPinned && (
                  <Badge variant="secondary" className="text-xs bg-primary/10 text-primary">
                    <Pin className="h-3 w-3 mr-1" />
                    Pinned
                  </Badge>
                )}
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(post.createdAt!), { addSuffix: true })}
                </span>
              </div>
              
              {post.title && (
                <h4 className="mt-1 font-medium text-foreground">{post.title}</h4>
              )}
              
              <p className="mt-2 text-foreground whitespace-pre-wrap break-words text-sm leading-relaxed">
                {post.content}
              </p>

              {post.images && post.images.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {post.images.slice(0, 4).map((img, idx) => (
                    <img 
                      key={idx}
                      src={img}
                      alt=""
                      className="rounded-md object-cover w-full h-32"
                    />
                  ))}
                </div>
              )}

              <div className="flex items-center gap-4 mt-3 pt-2 border-t border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => { e.stopPropagation(); onLike(post.id); }}
                  className={`gap-1.5 ${post.isLiked ? "text-red-500" : "text-muted-foreground"}`}
                  data-testid={`button-like-post-${post.id}`}
                >
                  <Heart className={`h-4 w-4 ${post.isLiked ? "fill-current" : ""}`} />
                  <span>{post.likesCount || 0}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => { e.stopPropagation(); onComment(post.id); }}
                  className="gap-1.5 text-muted-foreground"
                  data-testid={`button-comment-post-${post.id}`}
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{post.commentsCount || 0}</span>
                </Button>
                
                {currentUserId && post.authorId && currentUserId !== post.authorId && (
                  <GiftButton
                    recipientId={post.authorId}
                    recipientName={post.author ? `${post.author.firstName} ${post.author.lastName}` : 'User'}
                    contentType="post"
                    contentId={post.id}
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-muted-foreground hover:text-yellow-500"
                  />
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
