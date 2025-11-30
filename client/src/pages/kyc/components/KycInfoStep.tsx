import { Shield, CheckCircle2, CreditCard, AlertTriangle, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { VERIFICATION_FEE, VERIFICATION_BENEFITS } from "../constants";

interface KycInfoStepProps {
  onStartVerification: () => void;
  isPending: boolean;
}

export function KycInfoStep({ onStartVerification, isPending }: KycInfoStepProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <CardTitle>Why Verify?</CardTitle>
        </div>
        <CardDescription>
          Verification helps prevent scams and builds trust
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4">
          {VERIFICATION_BENEFITS.map((benefit) => (
            <div key={benefit.title} className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium">{benefit.title}</p>
                <p className="text-sm text-muted-foreground">{benefit.description}</p>
              </div>
            </div>
          ))}
        </div>

        <Alert>
          <CreditCard className="h-4 w-4" />
          <AlertTitle>Verification Fee: N{VERIFICATION_FEE}</AlertTitle>
          <AlertDescription>
            This one-time fee covers the cost of NIN verification. If verification fails,
            you'll receive a full refund.
          </AlertDescription>
        </Alert>

        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Important Privacy Notice</AlertTitle>
          <AlertDescription>
            Your NIN photo and selfie will be used ONLY for one-time verification and
            deleted within 24 hours. We never store your actual NIN number.
          </AlertDescription>
        </Alert>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          onClick={onStartVerification}
          disabled={isPending}
          data-testid="button-start-verification"
        >
          {isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <CreditCard className="mr-2 h-4 w-4" />
          )}
          Pay N{VERIFICATION_FEE} & Start Verification
        </Button>
      </CardFooter>
    </Card>
  );
}
