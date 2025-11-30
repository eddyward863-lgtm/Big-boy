import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LOCATIONS, BEDROOMS, MAX_PRICE, PRICE_STEP } from "../constants";
import type { HostelFilters } from "../types";

interface FiltersPanelProps {
  filters: HostelFilters;
  onFilterChange: (key: string, value: string | number[]) => void;
  onReset: () => void;
}

export function FiltersPanel({ 
  filters, 
  onFilterChange,
  onReset,
}: FiltersPanelProps) {
  return (
    <div className="space-y-6 p-4">
      <div className="space-y-2">
        <Label>Location</Label>
        <Select
          value={filters.location}
          onValueChange={(value) => onFilterChange("location", value)}
        >
          <SelectTrigger data-testid="filter-location">
            <SelectValue placeholder="Select location" />
          </SelectTrigger>
          <SelectContent>
            {LOCATIONS.map(loc => (
              <SelectItem key={loc.value} value={loc.value}>
                {loc.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Bedrooms</Label>
        <Select
          value={filters.bedrooms}
          onValueChange={(value) => onFilterChange("bedrooms", value)}
        >
          <SelectTrigger data-testid="filter-bedrooms">
            <SelectValue placeholder="Select rooms" />
          </SelectTrigger>
          <SelectContent>
            {BEDROOMS.map(room => (
              <SelectItem key={room.value} value={room.value}>
                {room.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>Price Range (yearly)</Label>
          <span className="text-sm text-muted-foreground">
            {"\u20A6"}{filters.priceRange[0].toLocaleString()} - {"\u20A6"}{filters.priceRange[1].toLocaleString()}
          </span>
        </div>
        <Slider
          value={filters.priceRange}
          min={0}
          max={MAX_PRICE}
          step={PRICE_STEP}
          onValueChange={(value) => onFilterChange("priceRange", value)}
          data-testid="filter-price-range"
        />
      </div>

      <Button variant="outline" className="w-full" onClick={onReset} data-testid="button-reset-filters">
        Reset Filters
      </Button>
    </div>
  );
}
