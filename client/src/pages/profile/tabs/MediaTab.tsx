import { useLocation } from "wouter";
import { Image } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { PostWithAuthor } from "../types";

interface MediaTabProps {
  posts: PostWithAuthor[] | undefined;
  isLoading: boolean;
}

export function MediaTab({ posts, isLoading }: MediaTabProps) {
  const [, setLocation] = useLocation();
  
  const mediaPosts = posts?.filter(p => 
    (p.images && p.images.length > 0) || (p.videos && p.videos.length > 0)
  ) || [];

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-1">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <Skeleton key={i} className="aspect-square" />
        ))}
      </div>
    );
  }

  if (mediaPosts.length > 0) {
    return (
      <div className="grid grid-cols-3 gap-1">
        {mediaPosts.map(post => (
          <div 
            key={post.id} 
            className="aspect-square overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => setLocation("/the-plug")}
          >
            {post.images && post.images[0] && (
              <img 
                src={post.images[0]} 
                alt="" 
                className="w-full h-full object-cover"
                loading="lazy"
              />
            )}
            {post.videos && post.videos[0] && !post.images?.[0] && (
              <video 
                src={post.videos[0]} 
                className="w-full h-full object-cover"
              />
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <Card className="p-8 text-center">
      <Image className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
      <p className="text-muted-foreground">No media posts yet</p>
    </Card>
  );
}
