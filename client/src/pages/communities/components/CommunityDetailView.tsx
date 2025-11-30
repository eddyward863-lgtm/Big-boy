import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { AnimatePresence } from "framer-motion";
import { 
  Users,
  Plus,
  MessageCircle,
  ArrowLeft,
  Globe,
} from "lucide-react";
import { 
  COMMUNITY_CATEGORIES, 
  CATEGORY_COLORS, 
  TYPE_CONFIG,
  type CommunityWithOwner,
  type PostWithAuthor,
} from "../types";
import { PostCard } from "./PostCard";
import { CommentsDialog } from "./CommentsDialog";
import { CreatePostDialog } from "./CreatePostDialog";

function CategoryBadge({ category }: { category: string }) {
  const cat = COMMUNITY_CATEGORIES.find(c => c.value === category);
  const Icon = cat?.icon || Globe;
  const colorClass = CATEGORY_COLORS[category] || CATEGORY_COLORS.general;
  
  return (
    <Badge variant="outline" className={`text-xs gap-1 ${colorClass}`}>
      <Icon className="h-3 w-3" />
      {cat?.label || category}
    </Badge>
  );
}

interface CommunityDetailViewProps {
  slug: string;
  onBack: () => void;
}

export function CommunityDetailView({
  slug,
  onBack,
}: CommunityDetailViewProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const { data: community, isLoading: communityLoading } = useQuery<CommunityWithOwner>({
    queryKey: ['/api/communities', slug],
  });

  const { data: posts = [], isLoading: postsLoading } = useQuery<PostWithAuthor[]>({
    queryKey: ['/api/communities', community?.id, 'posts'],
    enabled: !!community?.id,
  });

  const joinMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', `/api/communities/${community?.id}/join`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/communities', slug] });
      queryClient.invalidateQueries({ queryKey: ['/api/communities/joined'] });
      toast({ title: "Joined community!" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const leaveMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', `/api/communities/${community?.id}/leave`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/communities', slug] });
      queryClient.invalidateQueries({ queryKey: ['/api/communities/joined'] });
      toast({ title: "Left community" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      const res = await apiRequest('POST', `/api/community-posts/${postId}/like`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/communities', community?.id, 'posts'] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  if (communityLoading) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  if (!community) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Community not found</p>
        <Button variant="ghost" onClick={onBack}>Go back</Button>
      </div>
    );
  }

  const isMember = !!community.membership;
  const typeConfig = TYPE_CONFIG[community.type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.public;
  const TypeIcon = typeConfig.icon;

  const pinnedPosts = posts.filter(p => p.isPinned);
  const regularPosts = posts.filter(p => !p.isPinned);
  const sortedPosts = [...pinnedPosts, ...regularPosts];

  return (
    <div className="flex flex-col pb-20 lg:pb-4">
      <div className="relative h-40 bg-gradient-to-br from-primary/30 to-primary/10">
        {community.coverUrl && (
          <img 
            src={community.coverUrl} 
            alt="" 
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-4 left-4 bg-background/50 backdrop-blur-sm"
          onClick={onBack}
          data-testid="button-back"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
      </div>

      <div className="relative px-4 -mt-12">
        <div className="flex items-end gap-4">
          <Avatar className="h-24 w-24 border-4 border-background">
            <AvatarImage src={community.iconUrl || undefined} />
            <AvatarFallback className="bg-primary/20 text-primary text-3xl font-bold">
              {community.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0 pb-2">
            <h1 className="text-2xl font-bold text-foreground truncate">{community.name}</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TypeIcon className="h-4 w-4" />
              <span>c/{community.slug}</span>
              {community.category && (
                <>
                  <span>-</span>
                  <CategoryBadge category={community.category} />
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 mt-4">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {community.membersCount || 0} members
            </span>
            <span className="flex items-center gap-1">
              <MessageCircle className="h-4 w-4" />
              {community.postsCount || 0} posts
            </span>
          </div>
          
          {isMember ? (
            <Button 
              variant="outline" 
              onClick={() => leaveMutation.mutate()}
              disabled={leaveMutation.isPending || community.membership?.role === 'owner'}
              data-testid="button-leave-community"
            >
              {community.membership?.role === 'owner' ? 'Owner' : leaveMutation.isPending ? 'Leaving...' : 'Leave'}
            </Button>
          ) : (
            <Button 
              onClick={() => joinMutation.mutate()}
              disabled={joinMutation.isPending}
              data-testid="button-join-community"
            >
              {joinMutation.isPending ? 'Joining...' : 'Join Community'}
            </Button>
          )}
        </div>
      </div>

      <div className="p-4 space-y-6">
        {community.description && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">About</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {community.description}
            </CardContent>
          </Card>
        )}

        {community.rules && community.rules.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Rules</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                {(community.rules as string[]).map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ol>
            </CardContent>
          </Card>
        )}

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Posts</h2>
          {isMember && (
            <Button onClick={() => setShowCreatePost(true)} data-testid="button-new-post">
              <Plus className="h-4 w-4 mr-2" />
              New Post
            </Button>
          )}
        </div>

        {postsLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-20 w-full" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : sortedPosts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">No posts yet. Be the first to share!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {sortedPosts.map(post => (
                <PostCard
                  key={post.id}
                  post={post}
                  community={community}
                  onLike={(postId) => likeMutation.mutate(postId)}
                  onComment={(postId) => setSelectedPostId(postId)}
                  currentUserId={user?.id}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <CreatePostDialog
        open={showCreatePost}
        onOpenChange={setShowCreatePost}
        communityId={community.id}
      />

      <CommentsDialog
        open={!!selectedPostId}
        onOpenChange={(open) => !open && setSelectedPostId(null)}
        postId={selectedPostId}
        communityId={community.id}
      />
    </div>
  );
}
