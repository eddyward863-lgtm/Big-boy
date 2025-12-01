import { createContext, useContext, useState, useCallback, useMemo, ReactNode } from "react";
import type { Product } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

const MAX_COMPARISON_ITEMS = 4;

interface Seller {
  firstName?: string;
  isVerified?: boolean;
  isSeller?: boolean;
  isOfficial?: boolean;
  isAdmin?: boolean;
  role?: string;
  id?: string;
  profileImageUrl?: string;
  rating?: number;
}

interface SellerSettings {
  latitude: string | null;
  longitude: string | null;
  locationVisible: boolean | null;
}

export interface ComparisonProduct extends Product {
  seller?: Seller;
  sellerSettings?: SellerSettings | null;
}

interface ComparisonContextType {
  comparisonItems: ComparisonProduct[];
  addToComparison: (product: ComparisonProduct) => boolean;
  removeFromComparison: (productId: string) => void;
  clearComparison: () => void;
  isInComparison: (productId: string) => boolean;
  canAddMore: boolean;
  comparisonCount: number;
}

const ComparisonContext = createContext<ComparisonContextType | undefined>(undefined);

const STORAGE_KEY = "comparison_items";

function getStoredItems(): ComparisonProduct[] {
  if (typeof window === "undefined") return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        return parsed.slice(0, MAX_COMPARISON_ITEMS);
      }
    }
  } catch {
  }
  return [];
}

function saveItems(items: ComparisonProduct[]) {
  if (typeof window === "undefined") return;
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
  }
}

export function ComparisonProvider({ children }: { children: ReactNode }) {
  const [comparisonItems, setComparisonItems] = useState<ComparisonProduct[]>(() => getStoredItems());
  const { toast } = useToast();

  const addToComparison = useCallback((product: ComparisonProduct): boolean => {
    let added = false;
    
    setComparisonItems(prev => {
      if (prev.some(item => item.id === product.id)) {
        toast({
          title: "Already in comparison",
          description: `${product.title} is already in your comparison list`,
        });
        return prev;
      }

      if (prev.length >= MAX_COMPARISON_ITEMS) {
        toast({
          variant: "destructive",
          title: "Comparison limit reached",
          description: `You can only compare up to ${MAX_COMPARISON_ITEMS} products`,
        });
        return prev;
      }

      added = true;
      const newItems = [...prev, product];
      saveItems(newItems);
      
      toast({
        title: "Added to comparison",
        description: `${product.title} added. ${MAX_COMPARISON_ITEMS - newItems.length} slots remaining.`,
      });
      
      return newItems;
    });
    
    return added;
  }, [toast]);

  const removeFromComparison = useCallback((productId: string) => {
    setComparisonItems(prev => {
      const product = prev.find(item => item.id === productId);
      const newItems = prev.filter(item => item.id !== productId);
      saveItems(newItems);
      
      if (product) {
        toast({
          title: "Removed from comparison",
          description: `${product.title} removed from comparison`,
        });
      }
      
      return newItems;
    });
  }, [toast]);

  const clearComparison = useCallback(() => {
    setComparisonItems([]);
    saveItems([]);
    toast({
      title: "Comparison cleared",
      description: "All products have been removed from comparison",
    });
  }, [toast]);

  const isInComparison = useCallback((productId: string): boolean => {
    return comparisonItems.some(item => item.id === productId);
  }, [comparisonItems]);

  const value = useMemo(() => ({
    comparisonItems,
    addToComparison,
    removeFromComparison,
    clearComparison,
    isInComparison,
    canAddMore: comparisonItems.length < MAX_COMPARISON_ITEMS,
    comparisonCount: comparisonItems.length,
  }), [comparisonItems, addToComparison, removeFromComparison, clearComparison, isInComparison]);

  return (
    <ComparisonContext.Provider value={value}>
      {children}
    </ComparisonContext.Provider>
  );
}

export function useComparison() {
  const context = useContext(ComparisonContext);
  if (!context) {
    throw new Error("useComparison must be used within ComparisonProvider");
  }
  return context;
}
