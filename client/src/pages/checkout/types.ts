import type { CartItemWithProduct } from "@/hooks/use-cart";
import type { Wallet } from "@shared/schema";

export type DeliveryMethod = "campus_meetup" | "pickup" | "seller_delivery";

export type PaymentMethod = "wallet" | "squad" | "squad_card" | "squad_ussd";

export interface OrderSuccessData {
  orderNumber: string;
  orderId: string;
}

export interface DeliveryFormData {
  deliveryMethod: DeliveryMethod;
  deliveryAddress: string;
  deliveryLocation: string;
  deliveryNotes: string;
}

export interface CheckoutState {
  deliveryMethod: DeliveryMethod;
  deliveryAddress: string;
  deliveryLocation: string;
  deliveryNotes: string;
  paymentMethod: PaymentMethod;
  orderSuccess: OrderSuccessData | null;
}

export interface PriceBreakdown {
  subtotal: number;
  platformFee: number;
  squadFeeEstimate: number;
  total: number;
  isSquadPayment: boolean;
}

export interface CreateOrderPayload {
  productId: string;
  deliveryMethod: string;
  deliveryAddress?: string;
  deliveryLocation?: string;
  deliveryNotes?: string;
}

export interface WalletPaymentPayload {
  productId: string;
  amount: number;
}

export interface SquadInitializePayload {
  amount: string;
  purpose: string;
  paymentDescription: string;
  paymentChannel?: "transfer" | "card" | "ussd";
}

export type { CartItemWithProduct, Wallet };
