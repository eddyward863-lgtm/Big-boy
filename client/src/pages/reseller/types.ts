import type { 
  ResellerSite as BaseResellerSite, 
  ResellerTransaction as BaseResellerTransaction, 
  ResellerCustomer as BaseResellerCustomer, 
  Wallet, 
  User, 
  ResellerWithdrawal as BaseResellerWithdrawal 
} from "@shared/schema";

export type ResellerTier = "starter" | "business" | "enterprise";

export interface TierInfo {
  id: ResellerTier;
  name: string;
  price: number;
  dailyLimit: string;
  profitMargin: string;
  features: string[];
  icon: any;
  popular?: boolean;
}

export interface ResellerSite extends Omit<BaseResellerSite, 'tier'> {
  siteName?: string;
  siteDescription?: string;
  contactEmail?: string;
  contactPhone?: string;
  whatsappNumber?: string;
  secondaryColor?: string;
  apiKey?: string;
  apiSecret?: string;
  apiRateLimit?: number;
  tier?: ResellerTier | "basic" | "silver" | "gold" | "platinum" | null;
}

export interface ResellerTransaction extends BaseResellerTransaction {
  type?: string;
}

export interface ResellerCustomer extends BaseResellerCustomer {
  transactionCount?: number;
}

export interface ResellerWithdrawal extends BaseResellerWithdrawal {
  adminNote?: string;
}

export interface ResellerStats {
  totalRevenue: string;
  totalProfit: string;
  totalTransactions: number;
  activeCustomers: number;
}

export interface WithdrawalSummary {
  totalEarnings: number;
  withdrawnAmount: number;
  availableBalance: number;
  pendingWithdrawals: number;
}

export interface WithdrawalData {
  withdrawals: ResellerWithdrawal[];
  summary: WithdrawalSummary;
}

export type { Wallet, User };
