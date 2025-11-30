import { useState } from "react";
import { PageHeader, AdTabs, AdsList, BoostDialog } from "./components";
import { useMyAds, useAdActions } from "./hooks";
import { filterProductsByTab, getAdCounts } from "./utils";
import type { ProductWithAnalytics, AdTab } from "./types";

export default function MyAdsPage() {
  const [activeTab, setActiveTab] = useState<AdTab>("all");
  const [showBoostDialog, setShowBoostDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductWithAnalytics | null>(null);

  const { products, isLoading } = useMyAds();
  const {
    deleteMutation,
    toggleVisibilityMutation,
    markAsSoldMutation,
    boostMutation,
  } = useAdActions();

  const filteredProducts = filterProductsByTab(products, activeTab);
  const counts = getAdCounts(products);

  const handleBoostClick = (product: ProductWithAnalytics) => {
    setSelectedProduct(product);
    setShowBoostDialog(true);
  };

  const handleBoost = (params: {
    productId: string;
    type: string;
    duration: number;
    amount: string;
  }) => {
    boostMutation.mutate(params, {
      onSuccess: () => {
        setShowBoostDialog(false);
        setSelectedProduct(null);
      },
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader totalCount={products.length} isLoading={isLoading} />

      <AdTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        counts={counts}
        isLoading={isLoading}
      />

      <AdsList
        products={filteredProducts}
        activeTab={activeTab}
        isLoading={isLoading}
        onToggleVisibility={(id) => toggleVisibilityMutation.mutate(id)}
        onBoost={handleBoostClick}
        onMarkAsSold={(id) => markAsSoldMutation.mutate(id)}
        onDelete={(id) => deleteMutation.mutate(id)}
        isToggling={toggleVisibilityMutation.isPending}
        isMarkingSold={markAsSoldMutation.isPending}
      />

      <BoostDialog
        open={showBoostDialog}
        onOpenChange={setShowBoostDialog}
        product={selectedProduct}
        onBoost={handleBoost}
        isPending={boostMutation.isPending}
      />
    </div>
  );
}
