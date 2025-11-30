import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  activeFilterCount: number;
  clearFilters: () => void;
}

export function EmptyState({ activeFilterCount, clearFilters }: EmptyStateProps) {
  return (
    <div className="text-center py-12">
      <p className="text-lg text-muted-foreground">No products found</p>
      <p className="text-sm text-muted-foreground mt-2">
        Try adjusting your filters or search query
      </p>
      {activeFilterCount > 0 && (
        <Button variant="outline" onClick={clearFilters} className="mt-4">
          Clear All Filters
        </Button>
      )}
    </div>
  );
}
