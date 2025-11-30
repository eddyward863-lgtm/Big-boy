import { Badge } from "@/components/ui/badge";
import { MapPin, Wallet, X } from "lucide-react";
import { DEFAULT_MAX_PRICE, MIN_SEARCH_CHARS, BROKE_STUDENT_MAX_PRICE } from "../constants";
import { getLocationLabel, formatConditionLabel } from "../utils";
import type { Category } from "@shared/schema";

interface ActiveFiltersProps {
  debouncedSearch: string;
  selectedCategory: string;
  condition: string;
  locationFilter: string;
  priceRange: [number, number];
  isBrokeStudentMode: boolean;
  categories: Category[] | undefined;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  setCondition: (condition: string) => void;
  setLocationFilter: (location: string) => void;
  setPriceRange: (range: [number, number]) => void;
}

export function ActiveFilters({
  debouncedSearch,
  selectedCategory,
  condition,
  locationFilter,
  priceRange,
  isBrokeStudentMode,
  categories,
  setSearchQuery,
  setSelectedCategory,
  setCondition,
  setLocationFilter,
  setPriceRange,
}: ActiveFiltersProps) {
  const hasActiveFilters = 
    debouncedSearch.length >= MIN_SEARCH_CHARS ||
    selectedCategory !== "all" ||
    condition !== "all" ||
    locationFilter !== "all" ||
    priceRange[0] > 0 ||
    priceRange[1] < DEFAULT_MAX_PRICE;

  if (!hasActiveFilters) return null;

  const handleClearSearch = () => setSearchQuery("");
  const handleClearCategory = () => setSelectedCategory("all");
  const handleClearCondition = () => setCondition("all");
  const handleClearLocation = () => setLocationFilter("all");
  const handleClearPrice = () => setPriceRange([0, DEFAULT_MAX_PRICE]);

  return (
    <div className="mb-4 flex flex-wrap gap-2" data-testid="active-filters-display">
      {debouncedSearch.length >= MIN_SEARCH_CHARS && (
        <Badge variant="outline" className="gap-1">
          Search: "{debouncedSearch}"
          <X className="h-3 w-3 cursor-pointer" onClick={handleClearSearch} />
        </Badge>
      )}
      {selectedCategory !== "all" && (
        <Badge variant="outline" className="gap-1">
          Category: {categories?.find(c => c.id === selectedCategory)?.name || selectedCategory}
          <X className="h-3 w-3 cursor-pointer" onClick={handleClearCategory} />
        </Badge>
      )}
      {condition !== "all" && (
        <Badge variant="outline" className="gap-1">
          Condition: {formatConditionLabel(condition)}
          <X className="h-3 w-3 cursor-pointer" onClick={handleClearCondition} />
        </Badge>
      )}
      {locationFilter !== "all" && (
        <Badge variant="outline" className="gap-1">
          <MapPin className="h-3 w-3" />
          {getLocationLabel(locationFilter)}
          <X className="h-3 w-3 cursor-pointer" onClick={handleClearLocation} />
        </Badge>
      )}
      {(priceRange[0] > 0 || priceRange[1] < DEFAULT_MAX_PRICE) && (
        <Badge variant="outline" className="gap-1">
          {isBrokeStudentMode ? (
            <>
              <Wallet className="h-3 w-3" />
              Broke Student Mode
            </>
          ) : (
            <>₦{priceRange[0].toLocaleString()} - ₦{priceRange[1].toLocaleString()}</>
          )}
          <X className="h-3 w-3 cursor-pointer" onClick={handleClearPrice} />
        </Badge>
      )}
    </div>
  );
}
