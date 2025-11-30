import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CreditCard, Wallet } from "lucide-react";
import { formatCurrency } from "../utils";
import type { PaymentMethod } from "../types";

interface PaymentOptionsProps {
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  walletBalance: number;
  walletLoading: boolean;
  total: number;
}

export function PaymentOptions({
  paymentMethod,
  onPaymentMethodChange,
  walletBalance,
  walletLoading,
  total,
}: PaymentOptionsProps) {
  const insufficientBalance = walletBalance < total;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Payment Method
        </CardTitle>
        <CardDescription>Choose your preferred payment method</CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup
          value={paymentMethod}
          onValueChange={(v) => onPaymentMethodChange(v as PaymentMethod)}
          className="space-y-3"
        >
          <div className="flex items-center space-x-3 rounded-md border p-4 hover-elevate">
            <RadioGroupItem value="wallet" id="wallet" data-testid="radio-wallet" />
            <Label htmlFor="wallet" className="flex-1 cursor-pointer">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Pay with Wallet</span>
                </div>
                {walletLoading ? (
                  <Skeleton className="h-5 w-20" />
                ) : (
                  <Badge variant={insufficientBalance ? "destructive" : "default"}>
                    {formatCurrency(walletBalance)}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Pay instantly from your wallet balance
              </p>
              {insufficientBalance && paymentMethod === "wallet" && (
                <p className="text-sm text-destructive mt-1">
                  Insufficient balance. Please fund your wallet or use Bank Transfer.
                </p>
              )}
            </Label>
          </div>

          <div className="flex items-center space-x-3 rounded-md border-2 border-green-300 dark:border-green-600 p-4 bg-green-50 dark:bg-green-950/30 hover-elevate">
            <RadioGroupItem value="squad" id="squad" data-testid="radio-squad" />
            <Label htmlFor="squad" className="flex-1 cursor-pointer">
              <div className="flex items-center gap-2 flex-wrap">
                <CreditCard className="h-4 w-4 text-green-600" />
                <span className="font-medium text-green-700 dark:text-green-400">
                  Pay with Squad/GTCO
                </span>
                <Badge
                  variant="outline"
                  className="bg-green-100 text-green-700 border-green-300"
                >
                  Instant
                </Badge>
              </div>
              <p className="text-sm text-green-600 dark:text-green-400 mt-1 font-medium">
                Bank Transfer - Instant settlement (T+0)
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Funds arrive immediately. Fastest option for order confirmation.
              </p>
            </Label>
          </div>

          <div className="flex items-center space-x-3 rounded-md border p-4 hover-elevate">
            <RadioGroupItem
              value="squad_card"
              id="squad_card"
              data-testid="radio-squad-card"
            />
            <Label htmlFor="squad_card" className="flex-1 cursor-pointer">
              <div className="flex items-center gap-2 flex-wrap">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Credit/Debit Card</span>
                <Badge variant="secondary">1-3 Business Days</Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Standard settlement (T+1 to T+3). Order processes after payment clears.
              </p>
            </Label>
          </div>

          <div className="flex items-center space-x-3 rounded-md border p-4 hover-elevate">
            <RadioGroupItem
              value="squad_ussd"
              id="squad_ussd"
              data-testid="radio-squad-ussd"
            />
            <Label htmlFor="squad_ussd" className="flex-1 cursor-pointer">
              <div className="flex items-center gap-2 flex-wrap">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">USSD</span>
                <Badge variant="secondary">1-2 Business Days</Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Pay using your bank's USSD code. Standard settlement timing.
              </p>
            </Label>
          </div>
        </RadioGroup>
      </CardContent>
    </Card>
  );
}
