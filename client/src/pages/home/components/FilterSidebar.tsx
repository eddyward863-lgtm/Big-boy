import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FilterPanel } from "./FilterPanel";
import type { Category } from "@shared/schema";
import type { SortValue } from "../types";

interface FilterSidebarProps {
  activeFilterCount: number;
  categories: Category[] | undefined;
  selectedCategory: string;
  condition: string;
  locationFilter: string;
  distanceFilter: string;
  priceRange: [number, number];
  isBrokeStudentMode: boolean;
  sortBy: SortValue;
  minRating: number;
  verifiedSellerOnly: boolean;
  userLatitude: number | null;
  userLongitude: number | null;
  setSelectedCategory: (category: string) => void;
  setCondition: (condition: string) => void;
  setLocationFilter: (location: string) => void;
  setDistanceFilter: (distance: string) => void;
  setPriceRange: (range: [number, number]) => void;
  toggleBrokeStudentMode: () => void;
  setSortBy: (sort: SortValue) => void;
  setMinRating: (rating: number) => void;
  setVerifiedSellerOnly: (verified: boolean) => void;
  handleSearch: () => void;
  clearFilters: () => void;
}

export function FilterSidebar({
  activeFilterCount,
  categories,
  selectedCategory,
  condition,
  locationFilter,
  distanceFilter,
  priceRange,
  isBrokeStudentMode,
  sortBy,
  minRating,
  verifiedSellerOnly,
  userLatitude,
  userLongitude,
  setSelectedCategory,
  setCondition,
  setLocationFilter,
  setDistanceFilter,
  setPriceRange,
  toggleBrokeStudentMode,
  setSortBy,
  setMinRating,
  setVerifiedSellerOnly,
  handleSearch,
  clearFilters,
}: FilterSidebarProps) {
  return (
    <aside className="hidden lg:block w-64 flex-shrink-0">
      <div 
        className="sticky top-24 z-40 max-h-[calc(100vh-8rem)] overflow-y-auto overflow-x-hidden pr-2" 
        style={{ scrollbarWidth: 'thin', scrollbarColor: 'hsl(var(--muted-foreground) / 0.3) transparent' }}
      >
        <div className="space-y-6 pb-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Filters</h2>
            {activeFilterCount > 0 && (
              <Badge variant="secondary" data-testid="badge-active-filters">
                {activeFilterCount} active
              </Badge>
            )}
            <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-sidebar-clear-filters">
              Clear
            </Button>
          </div>
          <FilterPanel
            categories={categories}
            selectedCategory={selectedCategory}
            condition={condition}
            locationFilter={locationFilter}
            distanceFilter={distanceFilter}
            priceRange={priceRange}
            isBrokeStudentMode={isBrokeStudentMode}
            sortBy={sortBy}
            minRating={minRating}
            verifiedSellerOnly={verifiedSellerOnly}
            userLatitude={userLatitude}
            userLongitude={userLongitude}
            setSelectedCategory={setSelectedCategory}
            setCondition={setCondition}
            setLocationFilter={setLocationFilter}
            setDistanceFilter={setDistanceFilter}
            setPriceRange={setPriceRange}
            toggleBrokeStudentMode={toggleBrokeStudentMode}
            setSortBy={setSortBy}
            setMinRating={setMinRating}
            setVerifiedSellerOnly={setVerifiedSellerOnly}
            handleSearch={handleSearch}
            clearFilters={clearFilters}
          />
        </div>
      </div>
    </aside>
  );
}
