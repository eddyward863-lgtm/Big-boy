import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Loader2, Wallet, CreditCard } from "lucide-react";
import { formatCurrency, getPaymentButtonText } from "../utils";
import type { PaymentMethod, PriceBreakdown } from "../types";

interface CheckoutSummaryProps {
  priceBreakdown: PriceBreakdown;
  paymentMethod: PaymentMethod;
  isProcessing: boolean;
  canPlaceOrder: boolean;
  onPlaceOrder: () => void;
}

export function CheckoutSummary({
  priceBreakdown,
  paymentMethod,
  isProcessing,
  canPlaceOrder,
  onPlaceOrder,
}: CheckoutSummaryProps) {
  const { subtotal, platformFee, squadFeeEstimate, total, isSquadPayment } = priceBreakdown;

  const renderButtonContent = () => {
    if (isProcessing) {
      return (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Processing...
        </>
      );
    }

    const Icon = paymentMethod === "wallet" ? Wallet : CreditCard;
    const buttonText = getPaymentButtonText(paymentMethod, total);

    return (
      <>
        <Icon className="mr-2 h-4 w-4" />
        {buttonText}
      </>
    );
  };

  return (
    <Card className="sticky top-4">
      <CardHeader>
        <CardTitle>Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">Subtotal</span>
          <span data-testid="text-subtotal">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">Platform Fee (3.5%)</span>
          <span data-testid="text-platform-fee">{formatCurrency(platformFee)}</span>
        </div>
        {isSquadPayment && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Payment Fee</span>
            <span data-testid="text-payment-fee">{formatCurrency(squadFeeEstimate)}</span>
          </div>
        )}
        <Separator />
        <div className="flex items-center justify-between gap-4">
          <span className="font-semibold">Total</span>
          <span className="text-xl font-bold" data-testid="text-total">
            {formatCurrency(total)}
          </span>
        </div>

        <Button
          className="w-full"
          size="lg"
          onClick={onPlaceOrder}
          disabled={!canPlaceOrder}
          data-testid="button-place-order"
        >
          {renderButtonContent()}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          By placing this order, you agree to our Terms of Service and Privacy Policy
        </p>
      </CardContent>
    </Card>
  );
}
