import { Check, X, BadgeCheck, RefreshCw, Shield, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { VerificationResult } from "../types";

interface ResultSectionProps {
  result: VerificationResult;
  onRetry: () => void;
}

export function ResultSection({ result, onRetry }: ResultSectionProps) {
  if (result === "success") {
    return (
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <BadgeCheck className="h-8 w-8 text-green-600" />
          </div>
          <CardTitle data-testid="text-verification-success">
            Verification Successful!
          </CardTitle>
          <CardDescription>
            Your identity has been verified successfully
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <Badge variant="default" className="text-sm">
              <Shield className="mr-1 h-3 w-3" />
              Verified User
            </Badge>
          </div>

          <div className="rounded-md border p-4 space-y-2 text-sm">
            <div className="flex items-center gap-2 text-green-600">
              <Check className="h-4 w-4" />
              <span>NIN verified successfully</span>
            </div>
            <div className="flex items-center gap-2 text-green-600">
              <Check className="h-4 w-4" />
              <span>Face match confirmed</span>
            </div>
            <div className="flex items-center gap-2 text-green-600">
              <Check className="h-4 w-4" />
              <span>Liveness check passed</span>
            </div>
          </div>

          <Alert>
            <BadgeCheck className="h-4 w-4" />
            <AlertTitle>What's Next?</AlertTitle>
            <AlertDescription>
              You now have full access to all platform features. Your verified badge 
              will be visible on your profile and product listings.
            </AlertDescription>
          </Alert>
        </CardContent>
        <CardFooter>
          <Button className="w-full" data-testid="button-done">
            <Check className="mr-2 h-4 w-4" />
            Done
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
          <X className="h-8 w-8 text-red-600" />
        </div>
        <CardTitle data-testid="text-verification-failure">
          Verification Failed
        </CardTitle>
        <CardDescription>
          We couldn't verify your identity
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Verification Failed</AlertTitle>
          <AlertDescription>
            The verification process couldn't confirm your identity. 
            This could be due to poor image quality or a mismatch with your NIN details.
          </AlertDescription>
        </Alert>

        <div className="rounded-md border p-4 space-y-2 text-sm">
          <p className="font-medium">Common reasons for failure:</p>
          <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
            <li>Poor lighting in the selfie</li>
            <li>Face not clearly visible</li>
            <li>Wearing glasses or face coverings</li>
            <li>Information doesn't match NIN records</li>
          </ul>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          onClick={onRetry}
          data-testid="button-retry-verification"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Try Again
        </Button>
      </CardFooter>
    </Card>
  );
}
