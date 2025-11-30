import { Skeleton } from "@/components/ui/skeleton";

export function BookmarksSkeleton() {
  return (
    <div className="space-y-0 divide-y">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="py-4">
          <div className="flex items-start gap-3">
            <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
              <Skeleton className="h-16 w-full" />
              <div className="flex gap-6">
                <Skeleton className="h-8 w-14" />
                <Skeleton className="h-8 w-14" />
                <Skeleton className="h-8 w-14" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
