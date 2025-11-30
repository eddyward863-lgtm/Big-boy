import { PLATFORM_FEE_RATE, SQUAD_FEE_RATE, MAX_SQUAD_FEE } from "./constants";
import type { PaymentMethod, PriceBreakdown, DeliveryMethod } from "./types";

export function calculatePriceBreakdown(
  subtotal: number,
  paymentMethod: PaymentMethod
): PriceBreakdown {
  const platformFee = Math.round(subtotal * PLATFORM_FEE_RATE * 100) / 100;
  
  const isSquadPayment = 
    paymentMethod === "squad" || 
    paymentMethod === "squad_card" || 
    paymentMethod === "squad_ussd";
  
  const squadFeeEstimate = isSquadPayment
    ? Math.min(Math.round(subtotal * SQUAD_FEE_RATE * 100) / 100, MAX_SQUAD_FEE)
    : 0;
  
  const total = subtotal + platformFee + squadFeeEstimate;

  return {
    subtotal,
    platformFee,
    squadFeeEstimate,
    total,
    isSquadPayment,
  };
}

export function formatCurrency(amount: number): string {
  return `₦${amount.toLocaleString()}`;
}

export function parsePrice(price: number | string): number {
  if (typeof price === "number") return price;
  return parseFloat(price) || 0;
}

export function validateDeliveryDetails(
  deliveryMethod: DeliveryMethod,
  deliveryAddress: string,
  deliveryLocation: string
): { isValid: boolean; error?: string } {
  if (deliveryMethod === "seller_delivery") {
    if (!deliveryAddress || !deliveryLocation) {
      return {
        isValid: false,
        error: "Please provide delivery address and location",
      };
    }
  }
  return { isValid: true };
}

export function validateWalletBalance(
  balance: number,
  total: number
): { isValid: boolean; error?: string } {
  if (balance < total) {
    return {
      isValid: false,
      error: `Your wallet balance (₦${balance.toLocaleString()}) is less than the total (₦${total.toLocaleString()})`,
    };
  }
  return { isValid: true };
}

export function getPaymentChannelFromMethod(
  paymentMethod: PaymentMethod
): "transfer" | "card" | "ussd" {
  switch (paymentMethod) {
    case "squad_card":
      return "card";
    case "squad_ussd":
      return "ussd";
    default:
      return "transfer";
  }
}

export function getPaymentButtonText(
  paymentMethod: PaymentMethod,
  total: number
): string {
  const formattedTotal = formatCurrency(total);
  
  switch (paymentMethod) {
    case "wallet":
      return `Pay ${formattedTotal}`;
    case "squad":
      return `Pay ${formattedTotal} (Instant)`;
    case "squad_card":
      return `Pay ${formattedTotal} (Card)`;
    case "squad_ussd":
      return `Pay ${formattedTotal} (USSD)`;
    default:
      return `Pay ${formattedTotal}`;
  }
}
