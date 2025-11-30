import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FilterPanel } from "./FilterPanel";
import type { Category } from "@shared/schema";

interface FilterSidebarProps {
  activeFilterCount: number;
  categories: Category[] | undefined;
  selectedCategory: string;
  condition: string;
  locationFilter: string;
  priceRange: [number, number];
  isBrokeStudentMode: boolean;
  setSelectedCategory: (category: string) => void;
  setCondition: (condition: string) => void;
  setLocationFilter: (location: string) => void;
  setPriceRange: (range: [number, number]) => void;
  toggleBrokeStudentMode: () => void;
  handleSearch: () => void;
  clearFilters: () => void;
}

export function FilterSidebar({
  activeFilterCount,
  categories,
  selectedCategory,
  condition,
  locationFilter,
  priceRange,
  isBrokeStudentMode,
  setSelectedCategory,
  setCondition,
  setLocationFilter,
  setPriceRange,
  toggleBrokeStudentMode,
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
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear
            </Button>
          </div>
          <FilterPanel
            categories={categories}
            selectedCategory={selectedCategory}
            condition={condition}
            locationFilter={locationFilter}
            priceRange={priceRange}
            isBrokeStudentMode={isBrokeStudentMode}
            setSelectedCategory={setSelectedCategory}
            setCondition={setCondition}
            setLocationFilter={setLocationFilter}
            setPriceRange={setPriceRange}
            toggleBrokeStudentMode={toggleBrokeStudentMode}
            handleSearch={handleSearch}
            clearFilters={clearFilters}
          />
        </div>
      </div>
    </aside>
  );
}
