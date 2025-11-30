import { z } from "zod";
import { Crown, Rocket, Building2 } from "lucide-react";
import type { TierInfo } from "./types";

export const TIER_INFO: TierInfo[] = [
  {
    id: "starter",
    name: "Starter",
    price: 5000,
    dailyLimit: "₦50,000",
    profitMargin: "5%",
    features: [
      "Subdomain (yourname.eksuplug.com)",
      "₦50,000 daily transaction limit",
      "5% profit margin on all sales",
      "Basic dashboard analytics",
      "Email support",
    ],
    icon: Rocket,
  },
  {
    id: "business",
    name: "Business",
    price: 15000,
    dailyLimit: "₦200,000",
    profitMargin: "7%",
    popular: true,
    features: [
      "Everything in Starter",
      "₦200,000 daily transaction limit",
      "7% profit margin on all sales",
      "Custom branding (logo, colors)",
      "Priority support",
      "Customer management",
    ],
    icon: Building2,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 50000,
    dailyLimit: "Unlimited",
    profitMargin: "10%",
    features: [
      "Everything in Business",
      "Unlimited daily transactions",
      "10% profit margin on all sales",
      "Custom domain support",
      "API access (coming soon)",
      "Dedicated account manager",
      "Advanced analytics",
    ],
    icon: Crown,
  },
];

export const NIGERIAN_BANKS = [
  "Access Bank",
  "First Bank",
  "Guaranty Trust Bank (GTBank)",
  "United Bank for Africa (UBA)",
  "Zenith Bank",
  "Ecobank",
  "Fidelity Bank",
  "First City Monument Bank (FCMB)",
  "Polaris Bank",
  "Stanbic IBTC Bank",
  "Sterling Bank",
  "Union Bank",
  "Wema Bank",
  "Keystone Bank",
  "Unity Bank",
  "Jaiz Bank",
  "Providus Bank",
  "SunTrust Bank",
  "Titan Trust Bank",
  "Globus Bank",
  "Parallex Bank",
  "Kuda Bank",
  "Opay",
  "PalmPay",
  "Moniepoint",
  "Carbon",
  "Eyowo",
];

export const createResellerFormSchema = z.object({
  tier: z.enum(["starter", "business", "enterprise"]),
  siteName: z.string().min(3, "Site name must be at least 3 characters").max(100),
  subdomain: z.string().min(3).max(50).regex(/^[a-z0-9-]+$/, "Subdomain can only contain lowercase letters, numbers, and hyphens"),
  siteDescription: z.string().max(500).optional(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  contactPhone: z.string().max(20).optional(),
  whatsappNumber: z.string().max(20).optional(),
  businessName: z.string().max(200).optional(),
});

export const updateSettingsFormSchema = z.object({
  siteName: z.string().min(3, "Site name must be at least 3 characters").max(100),
  siteDescription: z.string().max(500).optional(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  contactPhone: z.string().max(20).optional(),
  whatsappNumber: z.string().max(20).optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color").optional(),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color").optional(),
});

export const withdrawalFormSchema = z.object({
  amount: z.coerce.number().min(1000, "Minimum withdrawal is ₦1,000"),
  bankName: z.string().min(2, "Bank name is required"),
  accountNumber: z.string().min(10, "Account number must be 10 digits").max(10, "Account number must be 10 digits"),
  accountName: z.string().min(2, "Account name is required"),
});

export type CreateResellerFormData = z.infer<typeof createResellerFormSchema>;
export type UpdateSettingsFormData = z.infer<typeof updateSettingsFormSchema>;
export type WithdrawalFormData = z.infer<typeof withdrawalFormSchema>;
