import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { Search, SlidersHorizontal, X, Signal } from "lucide-react";
import { VALIDITY_OPTIONS, PLAN_TYPE_OPTIONS, DATA_SIZE_OPTIONS } from "../constants";
import { parseDataSize } from "../utils";
import { PriceDisplay } from "./PriceDisplay";
import type { DataPlan, ValidityFilter, PlanTypeFilter, DataSizeFilter, SortByOption } from "../types";

interface PlanSelectorProps {
  plans: DataPlan[];
  isLoading: boolean;
  selectedPlanId: string | null;
  onPlanSelect: (planId: string) => void;
}

export function PlanSelector({
  plans,
  isLoading,
  selectedPlanId,
  onPlanSelect
}: PlanSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [validityFilter, setValidityFilter] = useState<ValidityFilter>("all");
  const [planTypeFilter, setPlanTypeFilter] = useState<PlanTypeFilter>("all");
  const [dataSizeFilter, setDataSizeFilter] = useState<DataSizeFilter>("all");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [sortBy, setSortBy] = useState<SortByOption>("price_asc");

  const filteredPlans = useMemo(() => {
    if (!plans) return [];
    
    let filtered = plans.filter(plan => {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery || 
        plan.dataAmount.toLowerCase().includes(searchLower) ||
        plan.validity.toLowerCase().includes(searchLower) ||
        plan.name.toLowerCase().includes(searchLower) ||
        plan.sellingPrice.toString().includes(searchQuery);
      
      const matchesPrice = plan.sellingPrice >= priceRange[0] && plan.sellingPrice <= priceRange[1];
      
      let matchesValidity = true;
      if (validityFilter !== "all") {
        const validityLower = plan.validity.toLowerCase();
        switch (validityFilter) {
          case "daily": matchesValidity = validityLower.includes("day") && !validityLower.includes("7") && !validityLower.includes("30"); break;
          case "weekly": matchesValidity = validityLower.includes("7") || validityLower.includes("week"); break;
          case "monthly": matchesValidity = validityLower.includes("30") || validityLower.includes("month"); break;
        }
      }
      
      let matchesPlanType = true;
      if (planTypeFilter !== "all") {
        const planName = plan.name.toLowerCase();
        switch (planTypeFilter) {
          case "sme": matchesPlanType = planName.includes("sme"); break;
          case "direct": matchesPlanType = planName.includes("direct") || (!planName.includes("sme") && !planName.includes("cg")); break;
          case "cg": matchesPlanType = planName.includes("cg") || planName.includes("corporate"); break;
        }
      }
      
      let matchesDataSize = true;
      if (dataSizeFilter !== "all") {
        const sizeMB = parseDataSize(plan.dataAmount);
        switch (dataSizeFilter) {
          case "small": matchesDataSize = sizeMB < 1024; break;
          case "medium": matchesDataSize = sizeMB >= 1024 && sizeMB < 3072; break;
          case "large": matchesDataSize = sizeMB >= 3072 && sizeMB < 10240; break;
          case "xlarge": matchesDataSize = sizeMB >= 10240; break;
        }
      }
      
      return matchesSearch && matchesPrice && matchesValidity && matchesPlanType && matchesDataSize;
    });

    switch (sortBy) {
      case "price_asc": filtered.sort((a, b) => a.sellingPrice - b.sellingPrice); break;
      case "price_desc": filtered.sort((a, b) => b.sellingPrice - a.sellingPrice); break;
      case "data_asc": filtered.sort((a, b) => parseDataSize(a.dataAmount) - parseDataSize(b.dataAmount)); break;
      case "data_desc": filtered.sort((a, b) => parseDataSize(b.dataAmount) - parseDataSize(a.dataAmount)); break;
    }

    return filtered;
  }, [plans, searchQuery, priceRange, validityFilter, planTypeFilter, dataSizeFilter, sortBy]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (validityFilter !== "all") count++;
    if (planTypeFilter !== "all") count++;
    if (dataSizeFilter !== "all") count++;
    if (priceRange[0] > 0 || priceRange[1] < 10000) count++;
    return count;
  }, [validityFilter, planTypeFilter, dataSizeFilter, priceRange]);

  const clearAllFilters = () => {
    setSearchQuery("");
    setValidityFilter("all");
    setPlanTypeFilter("all");
    setDataSizeFilter("all");
    setPriceRange([0, 10000]);
    setSortBy("price_asc");
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search plans (e.g., 1GB, 30 days, 500)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-plans"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="relative"
          data-testid="button-toggle-filters"
        >
          <SlidersHorizontal className="h-4 w-4 mr-2" />
          Filters
          {activeFiltersCount > 0 && (
            <Badge variant="default" className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
              {activeFiltersCount}
            </Badge>
          )}
        </Button>
      </div>

      <Collapsible open={showFilters} onOpenChange={setShowFilters}>
        <CollapsibleContent className="space-y-4 pt-2">
          <div className="p-4 rounded-lg border bg-muted/30 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-sm">Advanced Filters</h4>
              {activeFiltersCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFilters}
                  className="h-7 text-xs"
                  data-testid="button-clear-filters"
                >
                  <X className="h-3 w-3 mr-1" />
                  Clear All
                </Button>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Validity</Label>
                <Select value={validityFilter} onValueChange={(v) => setValidityFilter(v as ValidityFilter)}>
                  <SelectTrigger className="h-9" data-testid="select-validity-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VALIDITY_OPTIONS.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Plan Type</Label>
                <Select value={planTypeFilter} onValueChange={(v) => setPlanTypeFilter(v as PlanTypeFilter)}>
                  <SelectTrigger className="h-9" data-testid="select-plantype-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PLAN_TYPE_OPTIONS.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Data Size</Label>
                <Select value={dataSizeFilter} onValueChange={(v) => setDataSizeFilter(v as DataSizeFilter)}>
                  <SelectTrigger className="h-9" data-testid="select-datasize-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DATA_SIZE_OPTIONS.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Sort By</Label>
                <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortByOption)}>
                  <SelectTrigger className="h-9" data-testid="select-sort-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="price_asc">Price: Low to High</SelectItem>
                    <SelectItem value="price_desc">Price: High to Low</SelectItem>
                    <SelectItem value="data_asc">Data: Small to Large</SelectItem>
                    <SelectItem value="data_desc">Data: Large to Small</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Price Range</Label>
                <span className="text-xs text-muted-foreground">
                  ₦{priceRange[0].toLocaleString()} - ₦{priceRange[1].toLocaleString()}
                </span>
              </div>
              <Slider
                value={priceRange}
                onValueChange={(v) => setPriceRange(v as [number, number])}
                min={0}
                max={10000}
                step={100}
                className="mt-2"
                data-testid="slider-price-range"
              />
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {(searchQuery || activeFiltersCount > 0) && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Showing {filteredPlans.length} of {plans?.length || 0} plans</span>
          {filteredPlans.length === 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="h-auto p-0 text-primary"
            >
              Clear filters
            </Button>
          )}
        </div>
      )}

      {filteredPlans.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-[400px] overflow-y-auto pr-2">
          {filteredPlans.map((plan) => (
            <div
              key={plan.id}
              onClick={() => onPlanSelect(plan.id)}
              className={`p-4 rounded-md border-2 cursor-pointer transition-all ${
                selectedPlanId === plan.id
                  ? "border-primary bg-primary/5"
                  : "border-border hover-elevate"
              }`}
              data-testid={`card-plan-${plan.id}`}
            >
              <div className="text-lg font-bold">{plan.dataAmount}</div>
              <div className="text-sm text-muted-foreground">{plan.validity}</div>
              <div className="mt-2 space-y-1">
                <PriceDisplay 
                  marketPrice={plan.marketPrice} 
                  sellingPrice={plan.sellingPrice} 
                  savingsPercentage={plan.savingsPercentage}
                  size="small"
                />
                {plan.savingsAmount > 0 && (
                  <div className="text-xs text-green-600 dark:text-green-400 font-medium">
                    You Save ₦{plan.savingsAmount.toLocaleString()}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <Signal className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p>{searchQuery ? "No plans match your search." : "No plans available for this network."}</p>
          {searchQuery && (
            <Button 
              variant="ghost" 
              onClick={() => setSearchQuery("")}
              className="mt-2"
            >
              Clear search
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
