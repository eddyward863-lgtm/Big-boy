import { z } from "zod";

export const kycFormSchema = z.object({
  fullName: z.string().min(3, "Full name must be at least 3 characters"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  nin: z.string().length(11, "NIN must be exactly 11 digits").regex(/^\d+$/, "NIN must contain only numbers"),
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits").regex(/^\d+$/, "Phone number must contain only numbers"),
});

export const LIVENESS_PROMPTS = [
  "Please blink your eyes",
  "Turn your head slightly to the left",
  "Turn your head slightly to the right",
  "Look up briefly",
  "Smile naturally",
];

export const VERIFICATION_FEE = 500;

export const KYC_STEP_LABELS = [
  "Terms",
  "Info", 
  "Payment",
  "Selfie",
  "Verify",
  "Done"
];

export const STEP_PROGRESS_VALUES: Record<number, number> = {
  1: 0,
  2: 20,
  3: 40,
  4: 60,
  5: 80,
  6: 100,
};
