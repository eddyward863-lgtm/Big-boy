import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Wallet, Search, Tag, X, Star, ShieldCheck, ArrowUpDown, Navigation, Loader2 } from "lucide-react";
import { EKSU_LOCATIONS, CONDITIONS, DEFAULT_MAX_PRICE, SORT_OPTIONS, RATING_OPTIONS, DISTANCE_OPTIONS } from "../constants";
import type { Category } from "@shared/schema";
import type { SortValue } from "../types";

function CategorySkeleton() {
  return (
    <div className="p-2 space-y-1">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-8 w-full rounded-md" />
      ))}
    </div>
  );
}

interface FilterPanelProps {
  categories: Category[] | undefined;
  isCategoriesLoading?: boolean;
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

export function FilterPanel({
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

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-3 w-3 ${i < rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
      />
    ));
  };

  return (
    <ScrollArea className="max-h-[70vh] md:max-h-none">
      <div className="space-y-6 pr-4">
        <div className="p-3 rounded-md bg-muted/50 border">
          <div className="flex items-center gap-2 mb-2">
            <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
            <Label className="font-semibold">Sort By</Label>
          </div>
          <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortValue)}>
            <SelectTrigger 
              data-testid="select-sort-by" 
              className={sortBy !== "newest" ? "ring-2 ring-primary/50" : ""}
            >
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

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

        <div className="p-3 rounded-md bg-muted/50 border">
          <div className="flex items-center gap-2 mb-2">
            <Navigation className="h-4 w-4 text-muted-foreground" />
            <Label className="font-semibold">Distance</Label>
            {!userLatitude && !userLongitude && (
              <Badge variant="outline" className="text-xs">GPS Required</Badge>
            )}
          </div>
          <Select 
            value={distanceFilter} 
            onValueChange={setDistanceFilter}
            disabled={!userLatitude || !userLongitude}
          >
            <SelectTrigger 
              data-testid="select-distance" 
              className={distanceFilter !== "all" ? "ring-2 ring-primary/50" : ""}
            >
              <SelectValue placeholder="Any Distance" />
            </SelectTrigger>
            <SelectContent>
              {DISTANCE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {!userLatitude && !userLongitude && (
            <p className="text-xs text-muted-foreground mt-2">
              Enable location access to filter by distance
            </p>
          )}
        </div>

        <div className="p-3 rounded-md bg-muted/50 border">
          <div className="flex items-center gap-2 mb-2">
            <Star className="h-4 w-4 text-muted-foreground" />
            <Label className="font-semibold">Seller Rating</Label>
          </div>
          <Select value={minRating.toString()} onValueChange={(value) => setMinRating(parseInt(value))}>
            <SelectTrigger 
              data-testid="select-rating" 
              className={minRating > 0 ? "ring-2 ring-primary/50" : ""}
            >
              <SelectValue placeholder="All Ratings" />
            </SelectTrigger>
            <SelectContent>
              {RATING_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value.toString()}>
                  <div className="flex items-center gap-2">
                    {option.value > 0 && (
                      <div className="flex">{renderStars(option.value)}</div>
                    )}
                    <span>{option.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="p-3 rounded-md bg-muted/50 border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-muted-foreground" />
              <Label className="font-semibold">Verified Sellers Only</Label>
            </div>
            <Switch
              checked={verifiedSellerOnly}
              onCheckedChange={setVerifiedSellerOnly}
              data-testid="switch-verified-seller"
            />
          </div>
          {verifiedSellerOnly && (
            <p className="text-xs text-muted-foreground mt-2">
              Only showing products from verified sellers
            </p>
          )}
        </div>

        <div>
          <Button
            variant={isBrokeStudentMode ? "default" : "outline"}
            className={`w-full gap-2 ${isBrokeStudentMode ? "bg-green-600 text-white" : ""}`}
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
    </ScrollArea>
  );
}
