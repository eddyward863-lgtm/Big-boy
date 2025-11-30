import type { Product } from "@shared/schema";

export type ProductWithAnalytics = Product & { 
  inquiryCount: number;
};

export type AdTab = "all" | "active" | "sold" | "pending" | "boosted";

export interface BoostOption {
  type: string;
  duration: number;
  amount: string;
  label: string;
  description: string;
  highlight?: boolean;
}

export interface AdCounts {
  all: number;
  active: number;
  sold: number;
  pending: number;
  boosted: number;
}
