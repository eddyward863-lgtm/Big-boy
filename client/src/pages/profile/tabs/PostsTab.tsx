import { useLocation } from "wouter";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SocialPostCard } from "../components/SocialPostCard";
import type { PostWithAuthor } from "../types";

interface PostsTabProps {
  posts: PostWithAuthor[] | undefined;
  isLoading: boolean;
  isOwnProfile: boolean;
}

export function PostsTab({ posts, isLoading, isOwnProfile }: PostsTabProps) {
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  if (posts && posts.length > 0) {
    return (
      <div>
        {posts.map(post => (
          <SocialPostCard key={post.id} post={post} />
        ))}
      </div>
    );
  }

  return (
    <Card className="p-8 text-center">
      <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
      <p className="text-muted-foreground">No posts yet</p>
      {isOwnProfile && (
        <Button 
          variant="outline" 
          className="mt-4"
          onClick={() => setLocation("/the-plug")}
        >
          Create your first post
        </Button>
      )}
    </Card>
  );
}
