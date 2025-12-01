import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown, BadgeCheck, MapPin, Home } from "lucide-react";
import { 
  LOCATIONS, 
  BEDROOMS,
  ROOM_TYPES,
  MAX_PRICE, 
  PRICE_STEP, 
  DISTANCE_OPTIONS,
  AMENITY_CATEGORIES,
  AMENITIES,
  getAmenityIcon
} from "../constants";
import type { HostelFilters } from "../types";

interface FiltersPanelProps {
  filters: HostelFilters;
  onFilterChange: (key: string, value: string | number | number[] | string[] | boolean) => void;
  onToggleAmenity?: (amenity: string) => void;
  onReset: () => void;
}

export function FiltersPanel({ 
  filters, 
  onFilterChange,
  onToggleAmenity,
  onReset,
}: FiltersPanelProps) {
  const handleAmenityToggle = (amenity: string) => {
    if (onToggleAmenity) {
      onToggleAmenity(amenity);
    } else {
      const newAmenities = filters.selectedAmenities.includes(amenity)
        ? filters.selectedAmenities.filter(a => a !== amenity)
        : [...filters.selectedAmenities, amenity];
      onFilterChange("selectedAmenities", newAmenities);
    }
  };

  return (
    <ScrollArea className="h-[calc(100vh-8rem)]">
      <div className="space-y-6 p-4">
        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
          <div className="flex items-center gap-2">
            <BadgeCheck className="h-4 w-4 text-green-600" />
            <Label htmlFor="verified-only" className="font-medium cursor-pointer">
              Verified Only
            </Label>
          </div>
          <Switch
            id="verified-only"
            checked={filters.verifiedOnly}
            onCheckedChange={(checked) => onFilterChange("verifiedOnly", checked)}
            data-testid="filter-verified-only"
          />
        </div>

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

        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <Home className="h-3 w-3" />
            Room Type
          </Label>
          <Select
            value={filters.roomType}
            onValueChange={(value) => onFilterChange("roomType", value)}
          >
            <SelectTrigger data-testid="filter-room-type">
              <SelectValue placeholder="Select room type" />
            </SelectTrigger>
            <SelectContent>
              {ROOM_TYPES.map(type => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              Distance from Campus
            </Label>
            <Badge variant="secondary" className="text-xs">
              {filters.maxDistance < 10 ? `${filters.maxDistance}km` : "Any"}
            </Badge>
          </div>
          <Slider
            value={[DISTANCE_OPTIONS.findIndex(d => d.value === filters.maxDistance) || 4]}
            min={0}
            max={DISTANCE_OPTIONS.length - 1}
            step={1}
            onValueChange={([idx]) => onFilterChange("maxDistance", DISTANCE_OPTIONS[idx].value)}
            data-testid="filter-distance"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            {DISTANCE_OPTIONS.map((opt, idx) => (
              <span key={idx}>{opt.label}</span>
            ))}
          </div>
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

        <Separator />

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-base font-semibold">Amenities</Label>
            {filters.selectedAmenities.length > 0 && (
              <Badge variant="secondary" className="text-xs">
                {filters.selectedAmenities.length} selected
              </Badge>
            )}
          </div>
          
          {AMENITY_CATEGORIES.map((category) => (
            <Collapsible key={category.id} defaultOpen={category.id === "water" || category.id === "electricity"}>
              <CollapsibleTrigger className="flex items-center justify-between w-full py-2 text-sm font-medium hover:text-foreground/80" data-testid={`filter-category-${category.id}`}>
                {category.label}
                <ChevronDown className="h-4 w-4 transition-transform duration-200 [&[data-state=open]]:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-2 pb-2">
                {category.amenities.map((amenityValue) => {
                  const amenity = AMENITIES.find(a => a.value === amenityValue);
                  if (!amenity) return null;
                  const AmenityIcon = getAmenityIcon(amenityValue);
                  const isSelected = filters.selectedAmenities.includes(amenityValue);
                  
                  return (
                    <div 
                      key={amenityValue} 
                      className="flex items-center space-x-3 py-1"
                    >
                      <Checkbox
                        id={`amenity-${amenityValue}`}
                        checked={isSelected}
                        onCheckedChange={() => handleAmenityToggle(amenityValue)}
                        data-testid={`filter-amenity-${amenityValue}`}
                      />
                      <label 
                        htmlFor={`amenity-${amenityValue}`}
                        className="flex items-center gap-2 text-sm cursor-pointer"
                      >
                        <AmenityIcon className="h-4 w-4 text-muted-foreground" />
                        {amenity.label}
                      </label>
                    </div>
                  );
                })}
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>

        <Separator />

        <Button 
          variant="outline" 
          className="w-full" 
          onClick={onReset} 
          data-testid="button-reset-filters"
        >
          Reset All Filters
        </Button>
      </div>
    </ScrollArea>
  );
}
