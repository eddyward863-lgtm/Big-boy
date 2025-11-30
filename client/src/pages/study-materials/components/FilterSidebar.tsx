import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LEVELS, MATERIAL_TYPES, FACULTIES } from "../constants";
import type { MaterialFilters } from "../types";

interface FilterSidebarProps {
  filters: MaterialFilters;
  onFilterChange: (key: string, value: string) => void;
  onReset: () => void;
}

export function FilterSidebar({
  filters,
  onFilterChange,
  onReset,
}: FilterSidebarProps) {
  const hasFilters = filters.level !== "all" || filters.faculty !== "all" || filters.materialType !== "all";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Filters</h3>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={onReset} data-testid="button-reset-filters">
            Reset
          </Button>
        )}
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Level</Label>
          <Select value={filters.level} onValueChange={(v) => onFilterChange("level", v)}>
            <SelectTrigger data-testid="filter-level">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LEVELS.map(level => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Faculty</Label>
          <Select value={filters.faculty} onValueChange={(v) => onFilterChange("faculty", v)}>
            <SelectTrigger data-testid="filter-faculty">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FACULTIES.map(faculty => (
                <SelectItem key={faculty.value} value={faculty.value}>
                  {faculty.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Material Type</Label>
          <Select value={filters.materialType} onValueChange={(v) => onFilterChange("materialType", v)}>
            <SelectTrigger data-testid="filter-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MATERIAL_TYPES.map(type => (
                <SelectItem key={type.value} value={type.value}>
                  <span className="flex items-center gap-2">
                    <type.icon className="h-4 w-4" />
                    {type.label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
