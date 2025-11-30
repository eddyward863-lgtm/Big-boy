import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MapPin, Wallet, Search, Tag, X } from "lucide-react";
import { EKSU_LOCATIONS, CONDITIONS, DEFAULT_MAX_PRICE, BROKE_STUDENT_MAX_PRICE } from "../constants";
import type { Category } from "@shared/schema";

interface FilterPanelProps {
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

export function FilterPanel({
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
}: FilterPanelProps) {
  const [categorySearch, setCategorySearch] = useState("");

  const filteredCategories = categories?.filter(cat => 
    cat.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const handleMinPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    if (rawValue === "") return;
    const parsed = parseInt(rawValue);
    if (isNaN(parsed)) return;
    const value = Math.max(0, Math.min(parsed, priceRange[1]));
    setPriceRange([value, priceRange[1]]);
  };

  const handleMaxPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    if (rawValue === "") return;
    const parsed = parseInt(rawValue);
    if (isNaN(parsed)) return;
    const value = Math.max(priceRange[0], Math.min(parsed, DEFAULT_MAX_PRICE));
    setPriceRange([priceRange[0], value]);
  };

  const handleMinPriceBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const parsed = parseInt(e.target.value);
    if (isNaN(parsed) || parsed < 0) {
      setPriceRange([0, priceRange[1]]);
    } else if (parsed > priceRange[1]) {
      setPriceRange([priceRange[1], priceRange[1]]);
    }
  };

  const handleMaxPriceBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const parsed = parseInt(e.target.value);
    if (isNaN(parsed) || parsed < priceRange[0]) {
      setPriceRange([priceRange[0], priceRange[0]]);
    } else if (parsed > DEFAULT_MAX_PRICE) {
      setPriceRange([priceRange[0], DEFAULT_MAX_PRICE]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-3 rounded-md bg-muted/50 border">
        <div className="flex items-center gap-2 mb-2">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <Label className="font-semibold">Campus Location</Label>
        </div>
        <Select value={locationFilter} onValueChange={setLocationFilter}>
          <SelectTrigger 
            data-testid="select-location" 
            className={locationFilter !== "all" ? "ring-2 ring-primary/50" : ""}
          >
            <SelectValue placeholder="All Locations" />
          </SelectTrigger>
          <SelectContent>
            {EKSU_LOCATIONS.map((loc) => (
              <SelectItem key={loc.value} value={loc.value}>
                {loc.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Button
          variant={isBrokeStudentMode ? "default" : "outline"}
          className={`w-full gap-2 ${isBrokeStudentMode ? "bg-green-600 hover:bg-green-700 text-white" : ""}`}
          onClick={toggleBrokeStudentMode}
          data-testid="button-broke-student-filter"
        >
          <Wallet className="h-4 w-4" />
          Broke Student Mode
          {isBrokeStudentMode && (
            <Badge variant="secondary" className="ml-auto text-xs">Under ₦10k</Badge>
          )}
        </Button>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-2">
          <Tag className="h-4 w-4 text-muted-foreground" />
          <Label className="font-semibold">Category</Label>
        </div>
        <div className="relative mb-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search categories..."
            value={categorySearch}
            onChange={(e) => setCategorySearch(e.target.value)}
            className="pl-9"
            data-testid="input-category-search"
          />
        </div>
        <ScrollArea className="h-[180px] rounded-md border">
          <div className="p-2 space-y-1">
            <Button
              variant={selectedCategory === "all" ? "default" : "ghost"}
              size="sm"
              className="w-full justify-start"
              onClick={() => setSelectedCategory("all")}
              data-testid="category-all"
            >
              All Categories
            </Button>
            {filteredCategories?.map((cat) => (
              <Button
                key={cat.id}
                variant={selectedCategory === cat.id ? "default" : "ghost"}
                size="sm"
                className="w-full justify-start"
                onClick={() => setSelectedCategory(cat.id)}
                data-testid={`category-${cat.id}`}
              >
                {cat.name}
              </Button>
            ))}
            {categories && categorySearch && filteredCategories?.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No categories found
              </p>
            )}
          </div>
        </ScrollArea>
      </div>

      <div>
        <Label>Condition</Label>
        <Select value={condition} onValueChange={setCondition}>
          <SelectTrigger 
            data-testid="select-condition" 
            className={condition !== "all" ? "ring-2 ring-primary/50" : ""}
          >
            <SelectValue placeholder="Any Condition" />
          </SelectTrigger>
          <SelectContent>
            {CONDITIONS.map((cond) => (
              <SelectItem key={cond.value} value={cond.value}>
                {cond.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <Label>Price Range</Label>
          {(priceRange[0] > 0 || priceRange[1] < DEFAULT_MAX_PRICE) && (
            <Badge variant="secondary" className="text-xs">Active</Badge>
          )}
        </div>
        <div className="pt-2 space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <Label className="text-xs text-muted-foreground mb-1 block">Min</Label>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₦</span>
                <Input
                  type="number"
                  min={0}
                  max={DEFAULT_MAX_PRICE}
                  value={priceRange[0]}
                  onChange={handleMinPriceChange}
                  onBlur={handleMinPriceBlur}
                  className="pl-6"
                  data-testid="input-min-price"
                />
              </div>
            </div>
            <span className="text-muted-foreground mt-5">-</span>
            <div className="flex-1">
              <Label className="text-xs text-muted-foreground mb-1 block">Max</Label>
              <div className="relative">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₦</span>
                <Input
                  type="number"
                  min={0}
                  max={DEFAULT_MAX_PRICE}
                  value={priceRange[1]}
                  onChange={handleMaxPriceChange}
                  onBlur={handleMaxPriceBlur}
                  className="pl-6"
                  data-testid="input-max-price"
                />
              </div>
            </div>
          </div>
          <Slider
            value={priceRange}
            onValueChange={(value) => setPriceRange(value as [number, number])}
            max={DEFAULT_MAX_PRICE}
            step={500}
            data-testid="slider-price-range"
          />
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={handleSearch} className="flex-1" data-testid="button-apply-filters">
          Apply Filters
        </Button>
        <Button variant="outline" onClick={clearFilters} data-testid="button-clear-filters">
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
