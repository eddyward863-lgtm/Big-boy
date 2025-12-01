import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, X } from "lucide-react";
import { GENRES, STATUSES, SORT_OPTIONS } from "../constants";
import type { LibraryFilters } from "../types";

interface NovelFiltersProps {
  filters: LibraryFilters;
  onFilterChange: (key: keyof LibraryFilters, value: string) => void;
  onReset: () => void;
  variant?: "sidebar" | "inline";
}

export function NovelFilters({
  filters,
  onFilterChange,
  onReset,
  variant = "sidebar",
}: NovelFiltersProps) {
  if (variant === "inline") {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search novels..."
            value={filters.search}
            onChange={(e) => onFilterChange("search", e.target.value)}
            className="pl-9"
            data-testid="input-search-novels"
          />
        </div>
        
        <Select value={filters.genre} onValueChange={(v) => onFilterChange("genre", v)}>
          <SelectTrigger className="w-[140px]" data-testid="select-genre">
            <SelectValue placeholder="Genre" />
          </SelectTrigger>
          <SelectContent>
            {GENRES.map((genre) => (
              <SelectItem key={genre.id} value={genre.id}>
                {genre.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.status} onValueChange={(v) => onFilterChange("status", v)}>
          <SelectTrigger className="w-[140px]" data-testid="select-status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((status) => (
              <SelectItem key={status.id} value={status.id}>
                {status.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.sort} onValueChange={(v) => onFilterChange("sort", v)}>
          <SelectTrigger className="w-[160px]" data-testid="select-sort">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="search" className="text-sm font-medium">Search</Label>
        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="search"
            placeholder="Search novels..."
            value={filters.search}
            onChange={(e) => onFilterChange("search", e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>
      </div>

      <div>
        <Label className="text-sm font-medium">Genre</Label>
        <Select value={filters.genre} onValueChange={(v) => onFilterChange("genre", v)}>
          <SelectTrigger className="mt-2" data-testid="select-genre-sidebar">
            <SelectValue placeholder="Select genre" />
          </SelectTrigger>
          <SelectContent>
            {GENRES.map((genre) => (
              <SelectItem key={genre.id} value={genre.id}>
                {genre.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-sm font-medium">Status</Label>
        <Select value={filters.status} onValueChange={(v) => onFilterChange("status", v)}>
          <SelectTrigger className="mt-2" data-testid="select-status-sidebar">
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((status) => (
              <SelectItem key={status.id} value={status.id}>
                {status.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-sm font-medium">Sort by</Label>
        <Select value={filters.sort} onValueChange={(v) => onFilterChange("sort", v)}>
          <SelectTrigger className="mt-2" data-testid="select-sort-sidebar">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button variant="outline" className="w-full" onClick={onReset} data-testid="button-reset-filters">
        <X className="h-4 w-4 mr-2" />
        Reset Filters
      </Button>
    </div>
  );
}
