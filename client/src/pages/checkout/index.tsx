import { useCart } from "@/hooks/use-cart";
import { useCheckout, usePayment } from "./hooks";
import {
  CartItemsList,
  DeliveryOptions,
  PaymentOptions,
  CheckoutSummary,
  OrderConfirmation,
  CheckoutSkeleton,
  EmptyCart,
  CheckoutHeader,
} from "./components";

export default function CheckoutPage() {
  const { cartItems, subtotal, isLoading: cartLoading } = useCart();
  const { walletBalance, walletLoading } = usePayment();

  const {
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
  } = useCheckout({ walletBalance });

  if (orderSuccess) {
    return (
      <OrderConfirmation
        orderSuccess={orderSuccess}
        onViewOrders={() => setLocation("/orders")}
        onContinueShopping={() => setLocation("/")}
      />
    );
  }

  if (cartLoading) {
    return <CheckoutSkeleton />;
  }

  if (cartItems.length === 0) {
    return <EmptyCart onStartShopping={() => setLocation("/")} />;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <CheckoutHeader onBack={() => setLocation("/")} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <CartItemsList items={cartItems} />

          <DeliveryOptions
            deliveryMethod={deliveryMethod}
            onDeliveryMethodChange={setDeliveryMethod}
            deliveryLocation={deliveryLocation}
            onDeliveryLocationChange={setDeliveryLocation}
            deliveryAddress={deliveryAddress}
            onDeliveryAddressChange={setDeliveryAddress}
            deliveryNotes={deliveryNotes}
            onDeliveryNotesChange={setDeliveryNotes}
          />

          <PaymentOptions
            paymentMethod={paymentMethod}
            onPaymentMethodChange={setPaymentMethod}
            walletBalance={walletBalance}
            walletLoading={walletLoading}
            total={priceBreakdown.total}
          />
        </div>

        <div className="lg:col-span-1">
          <CheckoutSummary
            priceBreakdown={priceBreakdown}
            paymentMethod={paymentMethod}
            isProcessing={isProcessing}
            canPlaceOrder={canPlaceOrder}
            onPlaceOrder={handlePlaceOrder}
          />
        </div>
      </div>
    </div>
  );
}
