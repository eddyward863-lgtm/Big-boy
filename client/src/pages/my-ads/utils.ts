import type { ProductWithAnalytics, AdTab, AdCounts } from "./types";

export function filterProductsByTab(
  products: ProductWithAnalytics[],
  tab: AdTab
): ProductWithAnalytics[] {
  switch (tab) {
    case "active":
      return products.filter(
        (p) => p.isAvailable && p.isApproved && !p.isSold && !p.isFlagged
      );
    case "sold":
      return products.filter((p) => p.isSold);
    case "pending":
      return products.filter((p) => !p.isApproved && !p.isFlagged);
    case "boosted":
      return products.filter((p) => p.isBoosted && !p.isSold);
    default:
      return products;
  }
}

export function getAdCounts(products: ProductWithAnalytics[]): AdCounts {
  return {
    all: products.length,
    active: products.filter(
      (p) => p.isAvailable && p.isApproved && !p.isSold && !p.isFlagged
    ).length,
    sold: products.filter((p) => p.isSold).length,
    pending: products.filter((p) => !p.isApproved && !p.isFlagged).length,
    boosted: products.filter((p) => p.isBoosted && !p.isSold).length,
  };
}

export function canBoostProduct(product: ProductWithAnalytics): boolean {
  return Boolean(product.isApproved) && !product.isSold && !product.isBoosted;
}

export function canMarkAsSold(product: ProductWithAnalytics): boolean {
  return Boolean(product.isApproved) && !product.isSold;
}

export function canToggleVisibility(product: ProductWithAnalytics): boolean {
  return !product.isSold;
}
