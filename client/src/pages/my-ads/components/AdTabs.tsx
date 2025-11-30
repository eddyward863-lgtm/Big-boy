import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import type { AdTab, AdCounts } from "../types";

interface AdTabsProps {
  activeTab: AdTab;
  onTabChange: (tab: AdTab) => void;
  counts: AdCounts;
  isLoading?: boolean;
}

export function AdTabs({ activeTab, onTabChange, counts, isLoading }: AdTabsProps) {
  if (isLoading) {
    return <Skeleton className="h-10 w-full mb-6" />;
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={(v) => onTabChange(v as AdTab)}
      className="mb-6"
    >
      <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="all" data-testid="tab-all">
          All ({counts.all})
        </TabsTrigger>
        <TabsTrigger value="active" data-testid="tab-active">
          Active ({counts.active})
        </TabsTrigger>
        <TabsTrigger value="sold" data-testid="tab-sold">
          Sold ({counts.sold})
        </TabsTrigger>
        <TabsTrigger value="pending" data-testid="tab-pending">
          Pending ({counts.pending})
        </TabsTrigger>
        <TabsTrigger value="boosted" data-testid="tab-boosted">
          Boosted ({counts.boosted})
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
