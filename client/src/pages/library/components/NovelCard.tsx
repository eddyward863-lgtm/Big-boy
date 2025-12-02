import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RatingStars } from "./RatingStars";
import { BookOpen, Eye, Heart, Bookmark } from "lucide-react";
import type { Novel } from "../types";

interface NovelCardProps {
  novel: Novel;
  variant?: "default" | "compact" | "featured";
}

export function NovelCard({ novel, variant = "default" }: NovelCardProps) {
  const statusColors = {
    ongoing: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    completed: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    hiatus: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    draft: "bg-muted text-muted-foreground",
  };

  if (variant === "compact") {
    return (
      <Link href={`/library/novel/${novel.id}`}>
        <Card className="hover-elevate overflow-visible cursor-pointer">
          <CardContent className="p-3 flex gap-3">
            <div className="w-16 h-20 flex-shrink-0 rounded-md overflow-hidden bg-muted">
              {novel.coverUrl ? (
                <img
                  src={novel.coverUrl}
                  alt={novel.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <BookOpen className="h-6 w-6 text-muted-foreground" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-sm line-clamp-1" data-testid={`text-title-${novel.id}`}>
                {novel.title}
              </h3>
              <p className="text-xs text-muted-foreground line-clamp-1">
                by {novel.authorName}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <RatingStars rating={Number(novel.rating)} size="sm" />
                <span className="text-xs text-muted-foreground">
                  {novel.chaptersCount} ch
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    );
  }

  if (variant === "featured") {
    return (
      <Link href={`/library/novel/${novel.id}`}>
        <div className="relative w-full h-64 rounded-xl overflow-hidden cursor-pointer group">
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10" />
          {novel.coverUrl ? (
            <img
              src={novel.coverUrl}
              alt={novel.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <BookOpen className="h-16 w-16 text-muted-foreground" />
            </div>
          )}
          <div className="absolute bottom-0 left-0 right-0 p-4 z-20">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className={`${statusColors[novel.status]} text-xs`}>
                {novel.status}
              </Badge>
              {novel.isFree !== false ? (
                <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs">
                  Free
                </Badge>
              ) : novel.price ? (
                <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs">
                  {novel.currency || "NGN"} {parseFloat(novel.price).toLocaleString()}
                </Badge>
              ) : null}
            </div>
            <h3 className="text-xl font-bold text-white mt-2 line-clamp-1" data-testid={`text-featured-title-${novel.id}`}>
              {novel.title}
            </h3>
            <p className="text-white/80 text-sm line-clamp-1">
              by {novel.authorName}
            </p>
            <div className="flex items-center gap-4 mt-2 text-white/70 text-sm">
              <div className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                {formatNumber(novel.viewsCount)}
              </div>
              <div className="flex items-center gap-1">
                <Heart className="h-4 w-4" />
                {formatNumber(novel.likesCount)}
              </div>
              <RatingStars rating={Number(novel.rating)} size="sm" showValue />
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/library/novel/${novel.id}`}>
      <Card className="hover-elevate overflow-visible cursor-pointer h-full">
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-t-xl">
          {novel.coverUrl ? (
            <img
              src={novel.coverUrl}
              alt={novel.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <BookOpen className="h-12 w-12 text-muted-foreground" />
            </div>
          )}
          <Badge className={`absolute top-2 left-2 ${statusColors[novel.status]} text-xs`}>
            {novel.status}
          </Badge>
          {novel.isFree !== false ? (
            <Badge className="absolute top-2 right-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs">
              Free
            </Badge>
          ) : novel.price ? (
            <Badge className="absolute top-2 right-2 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs">
              {novel.currency || "NGN"} {parseFloat(novel.price).toLocaleString()}
            </Badge>
          ) : null}
        </div>
        <CardContent className="p-3">
          <h3 className="font-semibold text-sm line-clamp-2 min-h-[2.5rem]" data-testid={`text-title-${novel.id}`}>
            {novel.title}
          </h3>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
            by {novel.authorName}
          </p>
          <div className="flex items-center gap-1 mt-2">
            <RatingStars rating={Number(novel.rating)} size="sm" />
            <span className="text-xs text-muted-foreground ml-1">
              ({novel.ratingsCount})
            </span>
          </div>
          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <BookOpen className="h-3 w-3" />
              {novel.chaptersCount}
            </div>
            <div className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
              {formatNumber(novel.viewsCount)}
            </div>
          </div>
          {novel.genres && novel.genres.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {novel.genres.slice(0, 2).map(genre => (
                <Badge key={genre} variant="outline" className="text-[10px]">
                  {genre}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

export function NovelCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="aspect-[2/3] w-full bg-muted animate-pulse" />
      <CardContent className="p-3 space-y-2">
        <div className="h-4 bg-muted rounded animate-pulse" />
        <div className="h-3 bg-muted rounded w-2/3 animate-pulse" />
        <div className="h-3 bg-muted rounded w-1/2 animate-pulse" />
      </CardContent>
    </Card>
  );
}

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}
