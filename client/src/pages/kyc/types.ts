import type { KycVerification } from "@shared/schema";

export type KycStep = "info" | "payment" | "nin" | "selfie" | "processing" | "result";

export type KycStatus = "pending" | "in_review" | "approved" | "rejected" | "expired";

export interface KycFormData {
  nin: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  consent: boolean;
}

export interface PaymentInitResponse {
  paymentUrl: string;
  kycId: string;
}

export interface NinSubmitResponse {
  kycId: string;
  ninPhotoReceived: boolean;
}

export interface KycPageState {
  step: KycStep;
  selfieFile: File | null;
  selfiePreview: string | null;
  currentKycId: string | null;
  paymentUrl: string | null;
}

export type { KycVerification };
