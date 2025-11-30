import { AdCard } from "./AdCard";
import { AdCardSkeleton } from "./AdCardSkeleton";
import { EmptyState } from "./EmptyState";
import type { ProductWithAnalytics, AdTab } from "../types";

interface AdsListProps {
  products: ProductWithAnalytics[];
  activeTab: AdTab;
  isLoading?: boolean;
  onToggleVisibility: (id: string) => void;
  onBoost: (product: ProductWithAnalytics) => void;
  onMarkAsSold: (id: string) => void;
  onDelete: (id: string) => void;
  isToggling?: boolean;
  isMarkingSold?: boolean;
}

export function AdsList({
  products,
  activeTab,
  isLoading,
  onToggleVisibility,
  onBoost,
  onMarkAsSold,
  onDelete,
  isToggling,
  isMarkingSold,
}: AdsListProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <AdCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return <EmptyState activeTab={activeTab} />;
  }

  return (
    <div className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <AdCard
          key={product.id}
          product={product}
          onToggleVisibility={onToggleVisibility}
          onBoost={onBoost}
          onMarkAsSold={onMarkAsSold}
          onDelete={onDelete}
          isToggling={isToggling}
          isMarkingSold={isMarkingSold}
        />
      ))}
    </div>
  );
}
