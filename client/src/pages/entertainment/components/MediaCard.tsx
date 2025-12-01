import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Play, Star, Heart, Download, Clock, Film } from "lucide-react";
import type { MediaWithDetails } from "../types";

interface MediaCardProps {
  media: MediaWithDetails;
  onFavorite?: (id: string) => void;
  isFavoriting?: boolean;
}

export function MediaCard({ media, onFavorite, isFavoriting }: MediaCardProps) {
  const typeColors = {
    movie: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    anime: "bg-pink-500/10 text-pink-500 border-pink-500/20",
    series: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    documentary: "bg-green-500/10 text-green-500 border-green-500/20",
  };

  return (
    <Card className="group overflow-hidden hover-elevate transition-all duration-300" data-testid={`card-media-${media.id}`}>
      <div className="relative aspect-[2/3] overflow-hidden">
        {media.coverUrl ? (
          <img
            src={media.coverUrl}
            alt={media.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-muted flex items-center justify-center">
            <Film className="h-12 w-12 text-muted-foreground" />
          </div>
        )}
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        
        <Link href={`/entertainment/${media.slug}`}>
          <a className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Button size="icon" className="h-12 w-12 rounded-full bg-primary/90" data-testid={`button-play-${media.id}`}>
              <Play className="h-5 w-5 fill-current" />
            </Button>
          </a>
        </Link>

        <div className="absolute top-2 left-2 flex flex-col gap-1">
          <Badge className={`text-[10px] ${typeColors[media.type]}`} data-testid={`badge-type-${media.id}`}>
            {media.type.charAt(0).toUpperCase() + media.type.slice(1)}
          </Badge>
          {media.quality && (
            <Badge variant="secondary" className="text-[10px]">
              {media.quality}
            </Badge>
          )}
        </div>

        {onFavorite && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 h-8 w-8 bg-black/40 hover:bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => { e.preventDefault(); onFavorite(media.id); }}
            disabled={isFavoriting}
            data-testid={`button-favorite-${media.id}`}
          >
            <Heart className={`h-4 w-4 ${media.isFavorited ? "fill-red-500 text-red-500" : ""}`} />
          </Button>
        )}

        <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex items-center gap-2 text-white text-xs">
            {media.rating && Number(media.rating) > 0 && (
              <div className="flex items-center gap-1">
                <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                <span>{Number(media.rating).toFixed(1)}</span>
              </div>
            )}
            {media.duration && (
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>{media.duration}min</span>
              </div>
            )}
            {(media.downloadsCount ?? 0) > 0 && (
              <div className="flex items-center gap-1">
                <Download className="h-3 w-3" />
                <span>{media.downloadsCount}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <CardContent className="p-3">
        <Link href={`/entertainment/${media.slug}`}>
          <a className="block">
            <h3 className="font-semibold text-sm line-clamp-1 hover:text-primary transition-colors" data-testid={`text-title-${media.id}`}>
              {media.title}
            </h3>
          </a>
        </Link>
        <div className="flex items-center gap-2 mt-1">
          {media.releaseYear && (
            <span className="text-xs text-muted-foreground">{media.releaseYear}</span>
          )}
          {media.genres && media.genres.length > 0 && (
            <span className="text-xs text-muted-foreground truncate">
              {media.genres.slice(0, 2).join(", ")}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
