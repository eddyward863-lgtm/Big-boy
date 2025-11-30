import { CreditCard, Shield, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { VERIFICATION_FEE } from "../constants";

interface PaymentSectionProps {
  isProcessing: boolean;
  onPayment: () => void;
}

export function PaymentSection({ isProcessing, onPayment }: PaymentSectionProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          <CardTitle>Verification Payment</CardTitle>
        </div>
        <CardDescription>
          A one-time fee is required to process your verification
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-md border p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Verification Fee</span>
            <span className="text-xl font-bold">₦{VERIFICATION_FEE}</span>
          </div>
          <div className="text-sm text-muted-foreground">
            This fee covers:
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>NIN verification processing</li>
              <li>Biometric face matching</li>
              <li>Liveness detection check</li>
              <li>Verified badge on your profile</li>
            </ul>
          </div>
        </div>

        <Alert>
          <Shield className="h-4 w-4" />
          <AlertTitle>Secure Payment</AlertTitle>
          <AlertDescription>
            Your payment is processed securely through PayStack. We do not store your card details.
          </AlertDescription>
        </Alert>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          onClick={onPayment}
          disabled={isProcessing}
          data-testid="button-pay"
        >
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing Payment...
            </>
          ) : (
            <>
              <CreditCard className="mr-2 h-4 w-4" />
              Pay ₦{VERIFICATION_FEE}
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
