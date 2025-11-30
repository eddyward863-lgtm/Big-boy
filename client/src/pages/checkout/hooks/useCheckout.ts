import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useCart } from "@/hooks/use-cart";
import { 
  calculatePriceBreakdown, 
  validateDeliveryDetails, 
  validateWalletBalance,
  getPaymentChannelFromMethod,
} from "../utils";
import type {
  DeliveryMethod,
  PaymentMethod,
  OrderSuccessData,
  CreateOrderPayload,
  SquadInitializePayload,
} from "../types";

interface UseCheckoutOptions {
  walletBalance: number;
}

export function useCheckout({ walletBalance }: UseCheckoutOptions) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { cartItems, subtotal, clearCart } = useCart();

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("campus_meetup");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("wallet");
  const [orderSuccess, setOrderSuccess] = useState<OrderSuccessData | null>(null);

  const priceBreakdown = calculatePriceBreakdown(subtotal, paymentMethod);

  const createOrderMutation = useMutation({
    mutationFn: async (data: CreateOrderPayload) => {
      const res = await apiRequest("POST", "/api/orders", data);
      return res.json();
    },
  });

  const initializeSquadMutation = useMutation({
    mutationFn: async (data: SquadInitializePayload) => {
      const res = await apiRequest("POST", "/api/squad/initialize", data);
      return res.json();
    },
  });

  const isProcessing = createOrderMutation.isPending || initializeSquadMutation.isPending;

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      toast({
        variant: "destructive",
        title: "Cart Empty",
        description: "Please add items to your cart before checkout",
      });
      return;
    }

    const deliveryValidation = validateDeliveryDetails(
      deliveryMethod,
      deliveryAddress,
      deliveryLocation
    );
    if (!deliveryValidation.isValid) {
      toast({
        variant: "destructive",
        title: "Delivery Details Required",
        description: deliveryValidation.error,
      });
      return;
    }

    try {
      if (paymentMethod === "wallet") {
        const walletValidation = validateWalletBalance(walletBalance, priceBreakdown.total);
        if (!walletValidation.isValid) {
          toast({
            variant: "destructive",
            title: "Insufficient Balance",
            description: walletValidation.error,
          });
          return;
        }

        const orderResults = [];
        for (const item of cartItems) {
          const order = await createOrderMutation.mutateAsync({
            productId: item.productId,
            deliveryMethod,
            deliveryAddress: deliveryMethod === "seller_delivery" ? deliveryAddress : undefined,
            deliveryLocation: deliveryMethod === "seller_delivery" ? deliveryLocation : undefined,
            deliveryNotes: deliveryNotes || undefined,
          });
          orderResults.push(order);
        }

        await clearCart();

        queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
        queryClient.invalidateQueries({ queryKey: ["/api/orders/buyer"] });

        const firstOrder = orderResults[0];
        setOrderSuccess({
          orderNumber: firstOrder.orderNumber,
          orderId: firstOrder.id,
        });

        toast({
          title: "Order Placed Successfully",
          description: `Your order #${firstOrder.orderNumber} has been placed`,
        });
      } else {
        localStorage.setItem(
          "pendingCheckout",
          JSON.stringify({
            cartItems: cartItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
            })),
            deliveryMethod,
            deliveryAddress: deliveryMethod === "seller_delivery" ? deliveryAddress : undefined,
            deliveryLocation: deliveryMethod === "seller_delivery" ? deliveryLocation : undefined,
            deliveryNotes: deliveryNotes || undefined,
          })
        );

        const paymentChannel = getPaymentChannelFromMethod(paymentMethod);

        const result = await initializeSquadMutation.mutateAsync({
          amount: priceBreakdown.total.toFixed(2),
          purpose: "checkout_payment",
          paymentDescription: `Purchase of ${cartItems.length} item(s) from EKSU Marketplace`,
          paymentChannel,
        });

        if (result.checkoutUrl) {
          window.location.href = result.checkoutUrl;
        } else {
          throw new Error("No checkout URL received");
        }
      }
    } catch (error: any) {
      console.error("Checkout error:", error);
      toast({
        variant: "destructive",
        title: "Checkout Failed",
        description: error.message || "Failed to process your order. Please try again.",
      });
    }
  };

  const canPlaceOrder = 
    !isProcessing &&
    !(paymentMethod === "wallet" && walletBalance < priceBreakdown.total) &&
    !(deliveryMethod === "seller_delivery" && (!deliveryAddress || !deliveryLocation));

  return {
    deliveryMethod,
    setDeliveryMethod,
    deliveryAddress,
    setDeliveryAddress,
    deliveryLocation,
    setDeliveryLocation,
    deliveryNotes,
    setDeliveryNotes,
    paymentMethod,
    setPaymentMethod,
    orderSuccess,
    priceBreakdown,
    isProcessing,
    handlePlaceOrder,
    canPlaceOrder,
    setLocation,
  };
}
