export const KYC_STATUSES = {
  PENDING: "pending",
  IN_REVIEW: "in_review",
  APPROVED: "approved",
  REJECTED: "rejected",
  EXPIRED: "expired",
} as const;

export const KYC_STEPS = {
  INFO: "info",
  PAYMENT: "payment",
  NIN: "nin",
  SELFIE: "selfie",
  PROCESSING: "processing",
  RESULT: "result",
} as const;

export const VERIFICATION_FEE = 200;

export const MAX_SELFIE_SIZE_MB = 5;
export const MAX_SELFIE_SIZE_BYTES = MAX_SELFIE_SIZE_MB * 1024 * 1024;

export const SELFIE_TIPS = [
  "Use good lighting (face the light source)",
  "Look directly at the camera",
  "Remove glasses or face coverings",
  "Keep a neutral expression",
] as const;

export const VERIFICATION_BENEFITS = [
  {
    title: "Verified Badge",
    description: "Get a green verified badge on your profile",
  },
  {
    title: "Sell Products",
    description: "Only verified users can list items for sale",
  },
  {
    title: "Higher Trust",
    description: "Buyers prefer verified sellers",
  },
] as const;

export const REJECTION_REASONS = [
  "Poor lighting in selfie",
  "Face not clearly visible",
  "Wearing sunglasses or face coverings",
  "Different angle than NIN photo",
] as const;
