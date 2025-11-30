import { z } from "zod";

export const purchaseSchema = z.object({
  phoneNumber: z.string()
    .min(11, "Phone number must be at least 11 digits")
    .max(14, "Phone number is too long")
    .regex(/^(0|234|\+234)[789][01]\d{8}$/, "Enter a valid Nigerian phone number"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
});

export const QUICK_AIRTIME_AMOUNTS = [100, 200, 500, 1000, 2000, 5000] as const;

export const AIRTIME_LIMITS = {
  min: 50,
  max: 50000,
} as const;
