import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Search,
  BookOpen,
  TrendingUp,
  Clock,
  ChevronRight,
  Sparkles,
  Heart,
  Compass,
  Zap,
  Ghost,
  Coffee,
  Scroll,
  BookMarked,
  Library,
  PenLine,
  Home,
} from "lucide-react";
import {
  useFeaturedNovels,
  useTrendingNovels,
  useRecentlyUpdatedNovels,
  useContinueReading,
} from "./hooks";
import { NovelCard, NovelCardSkeleton } from "./components";
import { GENRES } from "./constants";

const genreIcons: Record<string, typeof Sparkles> = {
  fantasy: Sparkles,
  romance: Heart,
  mystery: Search,
  "sci-fi": Zap,
  horror: Ghost,
  adventure: Compass,
  "slice-of-life": Coffee,
  historical: Scroll,
};

export default function LibraryPage() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: featured, isLoading: featuredLoading } = useFeaturedNovels();
  const { data: trending, isLoading: trendingLoading } = useTrendingNovels();
  const { data: recentlyUpdated, isLoading: recentLoading } = useRecentlyUpdatedNovels();
  const { data: continueReading, isLoading: continueLoading } = useContinueReading();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/library/browse?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleGenreClick = (genreId: string) => {
    setLocation(`/library/browse?genre=${genreId}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back-home">
                <Home className="h-5 w-5" />
              </Button>
            </Link>
            <Library className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-2xl font-bold">Novel Library</h1>
              <p className="text-muted-foreground text-sm">Discover stories that captivate your imagination</p>
            </div>
          </div>
          {isAuthenticated && (
            <Link href="/library/my-novels">
              <Button variant="outline" data-testid="link-my-novels">
                <PenLine className="h-4 w-4 mr-2" />
                My Novels
              </Button>
            </Link>
          )}
        </div>

        <form onSubmit={handleSearch} className="mb-6">
          <div className="relative max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search novels by title, author, or genre..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-20"
              data-testid="input-search-main"
            />
            <Button
              type="submit"
              size="sm"
              className="absolute right-1 top-1/2 -translate-y-1/2"
              data-testid="button-search"
            >
              Search
            </Button>
          </div>
        </form>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Browse by Genre</h2>
            <Link href="/library/browse">
              <Button variant="ghost" size="sm" data-testid="link-browse-all">
                View All
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
          <ScrollArea className="w-full">
            <div className="flex gap-2 pb-2">
              {GENRES.filter(g => g.id !== "all").map((genre) => {
                const Icon = genreIcons[genre.id] || BookOpen;
                return (
                  <Button
                    key={genre.id}
                    variant="outline"
                    className="flex-shrink-0 gap-2"
                    onClick={() => handleGenreClick(genre.id)}
                    data-testid={`button-genre-${genre.id}`}
                  >
                    <Icon className="h-4 w-4" />
                    {genre.name}
                  </Button>
                );
              })}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>

        {featured && featured.length > 0 && (
          <section className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-500" />
                <h2 className="text-lg font-semibold">Featured Novels</h2>
              </div>
            </div>
            {featuredLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2].map(i => (
                  <div key={i} className="h-64 bg-muted rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              <ScrollArea className="w-full">
                <div className="flex gap-4 pb-2">
                  {featured.map((novel) => (
                    <div key={novel.id} className="min-w-[300px] md:min-w-[400px]">
                      <NovelCard novel={novel as any} variant="featured" />
                    </div>
                  ))}
                </div>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            )}
          </section>
        )}

        {isAuthenticated && continueReading && continueReading.length > 0 && (
          <section className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BookMarked className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold">Continue Reading</h2>
              </div>
            </div>
            {continueLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-24 bg-muted rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {continueReading.slice(0, 6).map((progress) => (
                  <Link key={progress.id} href={`/library/novel/${progress.novelId}`}>
                    <Card className="hover-elevate cursor-pointer overflow-visible">
                      <CardContent className="p-3 flex gap-3">
                        <div className="w-16 h-20 flex-shrink-0 rounded-md overflow-hidden bg-muted">
                          {progress.novelCover ? (
                            <img
                              src={progress.novelCover}
                              alt={progress.novelTitle}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <BookOpen className="h-6 w-6 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-sm line-clamp-1">
                            {progress.novelTitle}
                          </h3>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            by {progress.authorName}
                          </p>
                          <div className="mt-2">
                            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary transition-all"
                                style={{ width: `${progress.progress}%` }}
                              />
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {Number(progress.progress).toFixed(0)}% complete
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-rose-500" />
              <h2 className="text-lg font-semibold">Trending Now</h2>
            </div>
            <Link href="/library/browse?sort=popular">
              <Button variant="ghost" size="sm" data-testid="link-trending-all">
                View All
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
          {trendingLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5].map(i => (
                <NovelCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {trending?.slice(0, 10).map((novel) => (
                <NovelCard key={novel.id} novel={novel as any} />
              ))}
            </div>
          )}
        </section>

        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              <h2 className="text-lg font-semibold">Recently Updated</h2>
            </div>
            <Link href="/library/browse?sort=updated">
              <Button variant="ghost" size="sm" data-testid="link-recent-all">
                View All
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
          {recentLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5].map(i => (
                <NovelCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {recentlyUpdated?.slice(0, 10).map((novel) => (
                <NovelCard key={novel.id} novel={novel as any} />
              ))}
            </div>
          )}
        </section>

        <div className="text-center py-8">
          <Link href="/library/browse">
            <Button size="lg" data-testid="button-browse-all">
              <BookOpen className="mr-2 h-5 w-5" />
              Browse All Novels
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
