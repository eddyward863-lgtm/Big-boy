import { Skeleton } from "@/components/ui/skeleton";
import { useResellerData } from "./hooks";
import { TierSelectionView, ResellerDashboard } from "./components";

export default function ResellerPage() {
  const { site, wallet, isAdmin, isLoading, hasResellerSite } = useResellerData();

  if (isLoading) {
    return (
      <div className="container max-w-5xl mx-auto py-6 px-4">
        <Skeleton className="h-12 w-64 mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array(3).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      </div>
    );
  }

  if (hasResellerSite && site) {
    return <ResellerDashboard site={site} isAdmin={isAdmin} />;
  }

  return <TierSelectionView wallet={wallet} />;
}

export * from "./types";
export * from "./constants";
export * from "./hooks";
export * from "./components";
