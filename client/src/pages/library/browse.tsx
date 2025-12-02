import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Filter, BookOpen, X, ChevronLeft } from "lucide-react";
import { Link } from "wouter";
import { useNovels, useLibraryFilters } from "./hooks";
import { NovelCard, NovelCardSkeleton, NovelFilters } from "./components";
import { GENRES, STATUSES, SORT_OPTIONS } from "./constants";

export default function BrowsePage() {
  const [location] = useLocation();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [page, setPage] = useState(0);
  const limit = 20;

  const {
    filters,
    handleFilterChange,
    resetFilters,
    hasActiveFilters,
    setFilters,
  } = useLibraryFilters();

  useEffect(() => {
    const searchParams = new URLSearchParams(location.split("?")[1] || "");
    const genre = searchParams.get("genre");
    const status = searchParams.get("status");
    const sort = searchParams.get("sort");
    const search = searchParams.get("search");

    if (genre || status || sort || search) {
      setFilters({
        genre: genre || "all",
        status: status || "all",
        sort: sort || "popular",
        search: search || "",
      });
    }
  }, [location, setFilters]);

  const { data, isLoading, isFetching } = useNovels(filters, limit, page * limit);

  const handleLoadMore = useCallback(() => {
    if (data?.hasMore && !isFetching) {
      setPage(prev => prev + 1);
    }
  }, [data?.hasMore, isFetching]);

  const handleFilterChangeWithReset = useCallback((key: keyof typeof filters, value: string) => {
    setPage(0);
    handleFilterChange(key, value);
  }, [handleFilterChange]);

  const handleResetFilters = useCallback(() => {
    setPage(0);
    resetFilters();
  }, [resetFilters]);

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <Card className="sticky top-20">
              <CardContent className="p-4">
                <NovelFilters
                  filters={filters}
                  onFilterChange={handleFilterChangeWithReset}
                  onReset={handleResetFilters}
                />
              </CardContent>
            </Card>
          </aside>

          <main className="flex-1">
            <div className="flex flex-col gap-4 mb-6">
              <div className="flex items-center gap-4">
                <Link href="/library">
                  <Button variant="ghost" size="icon" data-testid="button-back">
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                </Link>
                <div>
                  <h1 className="text-2xl font-bold">Browse Novels</h1>
                  <p className="text-muted-foreground text-sm">
                    {data?.total || 0} novels available
                  </p>
                </div>
              </div>

              <div className="lg:hidden">
                <NovelFilters
                  filters={filters}
                  onFilterChange={handleFilterChangeWithReset}
                  onReset={handleResetFilters}
                  variant="inline"
                />
              </div>

              <div className="flex lg:hidden">
                <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="gap-2" data-testid="button-mobile-filter">
                      <Filter className="h-4 w-4" />
                      Filters
                      {hasActiveFilters && (
                        <Badge variant="secondary" className="text-xs">
                          Active
                        </Badge>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right">
                    <SheetHeader>
                      <SheetTitle>Filter Novels</SheetTitle>
                    </SheetHeader>
                    <div className="mt-6">
                      <NovelFilters
                        filters={filters}
                        onFilterChange={(key, value) => {
                          handleFilterChangeWithReset(key, value);
                        }}
                        onReset={() => {
                          handleResetFilters();
                          setMobileFilterOpen(false);
                        }}
                      />
                    </div>
                  </SheetContent>
                </Sheet>
              </div>

              {hasActiveFilters && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm text-muted-foreground">Active filters:</span>
                  {filters.genre !== "all" && (
                    <Badge variant="secondary" className="gap-1">
                      {GENRES.find(g => g.id === filters.genre)?.name}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => handleFilterChangeWithReset("genre", "all")}
                      />
                    </Badge>
                  )}
                  {filters.status !== "all" && (
                    <Badge variant="secondary" className="gap-1">
                      {STATUSES.find(s => s.id === filters.status)?.name}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => handleFilterChangeWithReset("status", "all")}
                      />
                    </Badge>
                  )}
                  {filters.sort !== "popular" && (
                    <Badge variant="secondary" className="gap-1">
                      {SORT_OPTIONS.find(s => s.id === filters.sort)?.name}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => handleFilterChangeWithReset("sort", "popular")}
                      />
                    </Badge>
                  )}
                  {filters.search && (
                    <Badge variant="secondary" className="gap-1">
                      Search: {filters.search}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => handleFilterChangeWithReset("search", "")}
                      />
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {Array.from({ length: 12 }).map((_, i) => (
                  <NovelCardSkeleton key={i} />
                ))}
              </div>
            ) : data?.novels && data.novels.length > 0 ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {data.novels.map((novel) => (
                    <NovelCard key={novel.id} novel={novel} />
                  ))}
                </div>

                {data.hasMore && (
                  <div className="flex justify-center mt-8">
                    <Button
                      onClick={handleLoadMore}
                      disabled={isFetching}
                      data-testid="button-load-more"
                    >
                      {isFetching ? "Loading..." : "Load More"}
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No novels found</h3>
                  <p className="text-muted-foreground text-sm text-center mb-4">
                    {hasActiveFilters
                      ? "Try adjusting your filters or search query"
                      : "No novels available yet"}
                  </p>
                  {hasActiveFilters && (
                    <Button onClick={handleResetFilters} data-testid="button-reset-filters-empty">
                      Reset Filters
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
