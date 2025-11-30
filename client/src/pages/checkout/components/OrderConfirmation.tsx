import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import type { OrderSuccessData } from "../types";

interface OrderConfirmationProps {
  orderSuccess: OrderSuccessData;
  onViewOrders: () => void;
  onContinueShopping: () => void;
}

export function OrderConfirmation({
  orderSuccess,
  onViewOrders,
  onContinueShopping,
}: OrderConfirmationProps) {
  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="rounded-full bg-green-100 dark:bg-green-900/30 p-4">
              <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400" />
            </div>
            <h1 className="text-2xl font-bold">Order Placed Successfully!</h1>
            <p className="text-muted-foreground">
              Thank you for your purchase. Your order has been confirmed.
            </p>
            <div className="bg-muted rounded-md p-4 w-full max-w-sm">
              <p className="text-sm text-muted-foreground">Order Number</p>
              <p
                className="text-2xl font-mono font-bold"
                data-testid="text-order-number"
              >
                {orderSuccess.orderNumber}
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              You will receive a notification when the seller confirms your order.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Button onClick={onViewOrders} data-testid="button-view-orders">
                View My Orders
              </Button>
              <Button
                variant="outline"
                onClick={onContinueShopping}
                data-testid="button-continue-shopping"
              >
                Continue Shopping
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
