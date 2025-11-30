import type { 
  Wallet as WalletType, 
  VtuTransaction, 
  VtuBeneficiary,
  ScheduledVtuPurchase,
  GiftData,
  ResellerSite
} from "@shared/schema";

export type NetworkType = "mtn" | "glo" | "airtel" | "9mobile";
export type ServiceType = "data" | "airtime" | "bills" | "schedule" | "gift" | "bulk" | "beneficiaries" | "reseller" | "rewards" | "history";
export type BillType = "cable" | "electricity" | "exam";
export type ScheduleFrequency = "daily" | "weekly" | "monthly";
export type ValidityFilter = "all" | "daily" | "weekly" | "monthly";
export type PlanTypeFilter = "all" | "sme" | "direct" | "cg" | "social" | "awoof";
export type DataSizeFilter = "all" | "small" | "medium" | "large" | "xlarge";
export type SortByOption = "price_asc" | "price_desc" | "data_asc" | "data_desc";

export interface BulkPurchaseItem {
  phoneNumber: string;
  planId?: string;
  amount?: number;
  network?: NetworkType;
}

export interface DataPlan {
  id: string;
  network: NetworkType;
  planType: string;
  planCode: string;
  name: string;
  dataAmount: string;
  validity: string;
  apiPrice: number;
  marketPrice: number;
  sellingPrice: number;
  profit: number;
  savingsAmount: number;
  savingsPercentage: number;
}

export interface PlansApiResponse {
  plans: DataPlan[];
  discount: { description: string; averageSavings: string };
  networks: Record<NetworkType, { 
    name: string; 
    displayName: string; 
    color: string; 
    bgColor: string; 
    textColor: string; 
    airtimeDiscount: number 
  }>;
}

export interface NetworkInfo {
  id: NetworkType;
  name: string;
  displayName: string;
  color: string;
  bgColor: string;
  textColor: string;
  prefixes: string[];
}

export interface BulkResult {
  phoneNumber: string;
  status: "success" | "failed";
  message: string;
}

export type { 
  WalletType, 
  VtuTransaction, 
  VtuBeneficiary, 
  ScheduledVtuPurchase, 
  GiftData,
  ResellerSite
};
