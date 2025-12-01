import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { FlashSale } from "@shared/schemas/products/flash-sales.schema";
import type { Product } from "@shared/schema";

export interface FlashSaleWithProduct extends FlashSale {
  product: Product;
}

interface UseFlashSalesOptions {
  activeOnly?: boolean;
  limit?: number;
  sortBy?: "endingSoon" | "discount" | "popular";
}

export function useFlashSales(options: UseFlashSalesOptions = {}) {
  const { activeOnly = true, limit, sortBy = "endingSoon" } = options;

  const flashSalesQuery = useQuery<FlashSaleWithProduct[]>({
    queryKey: ["/api/flash-sales", { activeOnly, limit, sortBy }],
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60,
  });

  const filterActiveSales = (sales: FlashSaleWithProduct[]): FlashSaleWithProduct[] => {
    const now = new Date();
    return sales.filter((sale) => {
      const endTime = new Date(sale.endTime);
      const startTime = new Date(sale.startTime);
      return sale.isActive && endTime > now && startTime <= now;
    });
  };

  const sortSales = (sales: FlashSaleWithProduct[]): FlashSaleWithProduct[] => {
    return [...sales].sort((a, b) => {
      switch (sortBy) {
        case "endingSoon":
          return new Date(a.endTime).getTime() - new Date(b.endTime).getTime();
        case "discount": {
          const discountA = ((parseFloat(String(a.originalPrice)) - parseFloat(String(a.salePrice))) / parseFloat(String(a.originalPrice))) * 100;
          const discountB = ((parseFloat(String(b.originalPrice)) - parseFloat(String(b.salePrice))) / parseFloat(String(b.originalPrice))) * 100;
          return discountB - discountA;
        }
        case "popular":
          return (b.sold || 0) - (a.sold || 0);
        default:
          return 0;
      }
    });
  };

  const rawSales = flashSalesQuery.data || [];
  const activeSales = activeOnly ? filterActiveSales(rawSales) : rawSales;
  const sortedSales = sortSales(activeSales);
  const displaySales = limit ? sortedSales.slice(0, limit) : sortedSales;

  return {
    flashSales: displaySales,
    allFlashSales: rawSales,
    isLoading: flashSalesQuery.isLoading,
    isError: flashSalesQuery.isError,
    error: flashSalesQuery.error,
    refetch: flashSalesQuery.refetch,
  };
}

export function useFlashSale(saleId: string) {
  const flashSaleQuery = useQuery<FlashSaleWithProduct>({
    queryKey: ["/api/flash-sales", saleId],
    enabled: !!saleId,
    staleTime: 1000 * 30,
  });

  return {
    flashSale: flashSaleQuery.data,
    isLoading: flashSaleQuery.isLoading,
    isError: flashSaleQuery.isError,
  };
}

export function usePurchaseFlashSale() {
  const purchaseMutation = useMutation({
    mutationFn: async ({ saleId, quantity = 1 }: { saleId: string; quantity?: number }) => {
      const res = await apiRequest("POST", `/api/flash-sales/${saleId}/purchase`, { quantity });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/flash-sales"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
  });

  return {
    purchase: purchaseMutation.mutateAsync,
    isPurchasing: purchaseMutation.isPending,
    isError: purchaseMutation.isError,
    error: purchaseMutation.error,
  };
}

export function calculateTimeRemaining(endTime: Date | string): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
  isExpired: boolean;
} {
  const end = new Date(endTime).getTime();
  const now = Date.now();
  const total = Math.max(0, end - now);

  if (total <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0, isExpired: true };
  }

  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  const hours = Math.floor((total % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((total % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((total % (1000 * 60)) / 1000);

  return { days, hours, minutes, seconds, total, isExpired: false };
}

export function calculateDiscountPercentage(originalPrice: string | number, salePrice: string | number): number {
  const original = typeof originalPrice === "number" ? originalPrice : parseFloat(originalPrice);
  const sale = typeof salePrice === "number" ? salePrice : parseFloat(salePrice);
  
  if (original <= 0 || sale < 0) return 0;
  return Math.round(((original - sale) / original) * 100);
}

export function calculateStockProgress(sold: number, quantity: number): number {
  if (quantity <= 0) return 100;
  return Math.min(100, Math.round((sold / quantity) * 100));
}

export function getStockStatus(sold: number, quantity: number): {
  remaining: number;
  percentage: number;
  isLowStock: boolean;
  isSoldOut: boolean;
} {
  const remaining = Math.max(0, quantity - sold);
  const percentage = calculateStockProgress(sold, quantity);
  
  return {
    remaining,
    percentage,
    isLowStock: remaining > 0 && remaining <= 5,
    isSoldOut: remaining <= 0,
  };
}
