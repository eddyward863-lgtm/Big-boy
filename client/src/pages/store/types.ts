import { z } from "zod";
import { purchaseSchema } from "./constants";

export interface StoreConfig {
  id: string;
  siteName: string;
  siteDescription: string | null;
  logoUrl: string | null;
  faviconUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
  contactEmail: string | null;
  contactPhone: string | null;
  whatsappNumber: string | null;
  tier: string;
  subdomain: string;
}

export interface DataPlan {
  id: string;
  network: string;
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
  resellerMargin?: number;
}

export interface NetworkInfo {
  name: string;
  color: string;
  prefixes: string[];
}

export interface PlansResponse {
  plans: DataPlan[];
  networks: Record<string, NetworkInfo>;
  discount: { percentage: number; isActive: boolean };
  profitMargin: number;
}

export type PurchaseFormData = z.infer<typeof purchaseSchema>;

export type ServiceTab = "data" | "airtime";

export interface PurchaseData {
  serviceType: ServiceTab;
  planId?: string;
  phoneNumber: string;
  email?: string;
  amount?: number;
}
