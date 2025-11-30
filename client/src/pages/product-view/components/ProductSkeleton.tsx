import { Skeleton } from "@/components/ui/skeleton";

export function ProductSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <Skeleton className="aspect-square rounded-lg" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-12 w-1/3" />
          <Skeleton className="h-24" />
        </div>
      </div>
    </div>
  );
}

export function ProductNotFound() {
  return (
    <div className="container mx-auto px-4 py-8 text-center">
      <p className="text-lg text-muted-foreground">Product not found</p>
    </div>
  );
}
