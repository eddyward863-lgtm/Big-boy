import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Plus, SlidersHorizontal } from "lucide-react";
import { FilterPanel } from "./FilterPanel";
import type { Category } from "@shared/schema";

interface PageHeaderProps {
  isSeller: boolean;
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

export function PageHeader({
  isSeller,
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
}: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 mb-6 flex-wrap">
      <h1 className="text-2xl font-bold">Browse Products</h1>
      <div className="flex gap-2 flex-wrap">
        {isSeller && (
          <Button asChild data-testid="button-create-listing">
            <Link href="/products/new">
              <Plus className="h-4 w-4 mr-2" />
              Sell Item
            </Link>
          </Button>
        )}
        <Sheet>
          <SheetTrigger asChild className="lg:hidden">
            <Button variant="outline" className="gap-2" data-testid="button-mobile-filters">
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <Badge variant="secondary" className="ml-1">{activeFilterCount}</Badge>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                Filters
                {activeFilterCount > 0 && (
                  <Badge variant="secondary">{activeFilterCount} active</Badge>
                )}
              </SheetTitle>
            </SheetHeader>
            <div className="mt-6">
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
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
