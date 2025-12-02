import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Filter, X } from "lucide-react";
import { GENRES, LANGUAGES, QUALITIES, YEARS } from "../types";
import type { MediaFilters as Filters } from "../types";

interface MediaFiltersProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  onClear: () => void;
}

export function MediaFilters({ filters, onFiltersChange, onClear }: MediaFiltersProps) {
  const hasFilters = filters.type || filters.genre || filters.year || filters.quality || filters.language || filters.search;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search movies, anime, series..."
            value={filters.search || ""}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            className="pl-9"
            data-testid="input-media-search"
          />
        </div>
        {hasFilters && (
          <Button variant="ghost" size="icon" onClick={onClear} data-testid="button-clear-filters">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Select
          value={filters.type || "all"}
          onValueChange={(value) => onFiltersChange({ ...filters, type: value as Filters["type"] })}
        >
          <SelectTrigger className="w-[120px]" data-testid="select-type">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="movie">Movies</SelectItem>
            <SelectItem value="anime">Anime</SelectItem>
            <SelectItem value="series">Series</SelectItem>
            <SelectItem value="documentary">Documentaries</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.genre || "all"}
          onValueChange={(value) => onFiltersChange({ ...filters, genre: value === "all" ? undefined : value })}
        >
          <SelectTrigger className="w-[130px]" data-testid="select-genre">
            <SelectValue placeholder="Genre" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Genres</SelectItem>
            {GENRES.map((genre) => (
              <SelectItem key={genre} value={genre}>{genre}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.year?.toString() || "all"}
          onValueChange={(value) => onFiltersChange({ ...filters, year: value === "all" ? undefined : Number(value) })}
        >
          <SelectTrigger className="w-[100px]" data-testid="select-year">
            <SelectValue placeholder="Year" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Years</SelectItem>
            {YEARS.map((year) => (
              <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.quality || "all"}
          onValueChange={(value) => onFiltersChange({ ...filters, quality: value === "all" ? undefined : value })}
        >
          <SelectTrigger className="w-[100px]" data-testid="select-quality">
            <SelectValue placeholder="Quality" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Quality</SelectItem>
            {QUALITIES.map((q) => (
              <SelectItem key={q} value={q}>{q}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.sort || "latest"}
          onValueChange={(value) => onFiltersChange({ ...filters, sort: value as Filters["sort"] })}
        >
          <SelectTrigger className="w-[120px]" data-testid="select-sort">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="latest">Latest</SelectItem>
            <SelectItem value="popular">Popular</SelectItem>
            <SelectItem value="rating">Top Rated</SelectItem>
            <SelectItem value="name">A-Z</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
