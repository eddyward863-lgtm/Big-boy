import { XCircle, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { REJECTION_REASONS } from "../constants";
import type { KycVerification } from "../types";

interface KycRejectedViewProps {
  kycStatus: KycVerification;
  onRetry: () => void;
}

export function KycRejectedView({ kycStatus, onRetry }: KycRejectedViewProps) {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-6">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900">
            <XCircle className="h-8 w-8 text-red-600" />
          </div>
          <CardTitle>Verification Rejected</CardTitle>
          <CardDescription>
            {kycStatus.rejectionReason ||
              "Your verification was not successful. A refund has been processed."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>What went wrong?</AlertTitle>
            <AlertDescription>
              The selfie didn't match the NIN photo closely enough. Common reasons:
              <ul className="list-disc pl-4 mt-2 text-sm">
                {REJECTION_REASONS.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={onRetry}>
            Try Again
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
