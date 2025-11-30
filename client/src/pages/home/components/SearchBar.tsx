import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { MIN_SEARCH_CHARS } from "../constants";

interface SearchBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  handleSearch: () => void;
}

export function SearchBar({ searchQuery, setSearchQuery, handleSearch }: SearchBarProps) {
  return (
    <div className="mb-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search products... (type 2+ characters)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          className={`pl-10 ${searchQuery.length >= MIN_SEARCH_CHARS ? "ring-2 ring-primary/50" : ""}`}
          data-testid="input-search-products"
        />
      </div>
      {searchQuery.length > 0 && searchQuery.length < MIN_SEARCH_CHARS && (
        <p className="text-xs text-muted-foreground mt-1">
          Type {MIN_SEARCH_CHARS - searchQuery.length} more character(s) to search
        </p>
      )}
    </div>
  );
}
