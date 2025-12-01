import { useState } from "react";
import { useRoute, Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Film, Tv, Clapperboard, BookOpen, History, Heart, TrendingUp, ArrowLeft } from "lucide-react";
import { useMedia, useFeaturedMedia, useMediaDetail, useMediaEpisodes, useMediaComments, useMediaActions, useWatchHistory, useMyFavorites } from "./hooks";
import { MediaCard, MediaFilters, FeaturedCarousel, MediaDetail } from "./components";
import type { MediaFilters as Filters } from "./types";

function MediaGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {children}
    </div>
  );
}

function MediaGridSkeleton() {
  return (
    <MediaGrid>
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="aspect-[2/3] rounded-lg" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </MediaGrid>
  );
}

function BrowsePage() {
  const [filters, setFilters] = useState<Filters>({ sort: "latest" });
  const [activeType, setActiveType] = useState("all");
  
  const { data: featured, isLoading: isFeaturedLoading } = useFeaturedMedia();
  const { data: media, isLoading } = useMedia({ ...filters, type: activeType as Filters["type"] });
  const { favoriteMutation } = useMediaActions();

  const typeFilters = [
    { value: "all", label: "All", icon: TrendingUp },
    { value: "movie", label: "Movies", icon: Film },
    { value: "anime", label: "Anime", icon: Clapperboard },
    { value: "series", label: "Series", icon: Tv },
    { value: "documentary", label: "Docs", icon: BookOpen },
  ];

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Entertainment Hub</h1>
          <p className="text-muted-foreground">Movies, Anime, Series & More</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/entertainment/history">
            <Button variant="outline" size="sm" className="gap-2" data-testid="button-history">
              <History className="h-4 w-4" />
              History
            </Button>
          </Link>
          <Link href="/entertainment/favorites">
            <Button variant="outline" size="sm" className="gap-2" data-testid="button-favorites">
              <Heart className="h-4 w-4" />
              My List
            </Button>
          </Link>
        </div>
      </div>

      {isFeaturedLoading ? (
        <Skeleton className="w-full h-[400px] rounded-xl" />
      ) : featured && featured.length > 0 ? (
        <FeaturedCarousel items={featured} />
      ) : null}

      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {typeFilters.map((type) => (
          <Button
            key={type.value}
            variant={activeType === type.value ? "default" : "outline"}
            size="sm"
            className="gap-2 flex-shrink-0"
            onClick={() => setActiveType(type.value)}
            data-testid={`button-type-${type.value}`}
          >
            <type.icon className="h-4 w-4" />
            {type.label}
          </Button>
        ))}
      </div>

      <MediaFilters
        filters={filters}
        onFiltersChange={setFilters}
        onClear={() => setFilters({ sort: "latest" })}
      />

      {isLoading ? (
        <MediaGridSkeleton />
      ) : media && media.length > 0 ? (
        <MediaGrid>
          {media.map((item) => (
            <MediaCard
              key={item.id}
              media={item}
              onFavorite={(id) => favoriteMutation.mutate(id)}
              isFavoriting={favoriteMutation.isPending}
            />
          ))}
        </MediaGrid>
      ) : (
        <div className="text-center py-16">
          <Film className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No content found</h3>
          <p className="text-muted-foreground">Try adjusting your filters or check back later</p>
        </div>
      )}
    </div>
  );
}

function DetailPage({ slug }: { slug: string }) {
  const { data: media, isLoading } = useMediaDetail(slug);
  const { data: episodes, isLoading: isEpisodesLoading } = useMediaEpisodes(media?.id || "");
  const { data: comments, isLoading: isCommentsLoading } = useMediaComments(media?.id || "");
  const { likeMutation, favoriteMutation, commentMutation, recordViewMutation } = useMediaActions();

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-5xl space-y-6">
        <Skeleton className="w-full h-[400px] rounded-xl" />
        <div className="flex gap-2">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-24" />
        </div>
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!media) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Film className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Content not found</h3>
        <p className="text-muted-foreground mb-4">This content may have been removed or is unavailable</p>
        <Link href="/entertainment">
          <Button className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Browse
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-5xl">
      <div className="mb-4">
        <Link href="/entertainment">
          <Button variant="ghost" size="sm" className="gap-2" data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
      </div>
      
      <MediaDetail
        media={media}
        episodes={episodes}
        comments={comments}
        isEpisodesLoading={isEpisodesLoading}
        isCommentsLoading={isCommentsLoading}
        onLike={() => likeMutation.mutate(media.id)}
        onFavorite={() => favoriteMutation.mutate(media.id)}
        onComment={(content) => commentMutation.mutate({ mediaId: media.id, content })}
        isCommentPending={commentMutation.isPending}
      />
    </div>
  );
}

function HistoryPage() {
  const { data: history, isLoading } = useWatchHistory();

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/entertainment">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Watch History</h1>
          <p className="text-muted-foreground">Continue where you left off</p>
        </div>
      </div>

      {isLoading ? (
        <MediaGridSkeleton />
      ) : history && history.length > 0 ? (
        <MediaGrid>
          {history.map((item) => (
            <MediaCard key={item.id} media={item} />
          ))}
        </MediaGrid>
      ) : (
        <div className="text-center py-16">
          <History className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No watch history</h3>
          <p className="text-muted-foreground">Start watching to build your history</p>
        </div>
      )}
    </div>
  );
}

function FavoritesPage() {
  const { data: favorites, isLoading } = useMyFavorites();
  const { favoriteMutation } = useMediaActions();

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/entertainment">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">My List</h1>
          <p className="text-muted-foreground">Your saved movies and shows</p>
        </div>
      </div>

      {isLoading ? (
        <MediaGridSkeleton />
      ) : favorites && favorites.length > 0 ? (
        <MediaGrid>
          {favorites.map((item) => (
            <MediaCard
              key={item.id}
              media={item}
              onFavorite={(id) => favoriteMutation.mutate(id)}
              isFavoriting={favoriteMutation.isPending}
            />
          ))}
        </MediaGrid>
      ) : (
        <div className="text-center py-16">
          <Heart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Your list is empty</h3>
          <p className="text-muted-foreground mb-4">Save movies and shows to watch later</p>
          <Link href="/entertainment">
            <Button>Browse Content</Button>
          </Link>
        </div>
      )}
    </div>
  );
}

export default function EntertainmentPage() {
  const [matchDetail, paramsDetail] = useRoute("/entertainment/:slug");
  const [matchHistory] = useRoute("/entertainment/history");
  const [matchFavorites] = useRoute("/entertainment/favorites");

  if (matchHistory) {
    return <HistoryPage />;
  }

  if (matchFavorites) {
    return <FavoritesPage />;
  }

  if (matchDetail && paramsDetail?.slug && paramsDetail.slug !== "history" && paramsDetail.slug !== "favorites") {
    return <DetailPage slug={paramsDetail.slug} />;
  }

  return <BrowsePage />;
}
