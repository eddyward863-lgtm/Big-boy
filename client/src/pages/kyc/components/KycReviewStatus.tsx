import { Clock, RefreshCw } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { KYC_STATUSES } from "../constants";
import { formatConfidenceScore } from "../utils";
import type { KycVerification } from "../types";

interface KycReviewStatusProps {
  kycStatus: KycVerification;
  onRefresh: () => void;
}

export function KycReviewStatus({ kycStatus, onRefresh }: KycReviewStatusProps) {
  const isManualReview = kycStatus.status === KYC_STATUSES.IN_REVIEW;

  return (
    <div className="container mx-auto max-w-2xl px-4 py-6">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100 dark:bg-yellow-900">
            <Clock className="h-8 w-8 text-yellow-600" />
          </div>
          <CardTitle>Verification In Progress</CardTitle>
          <CardDescription>
            {isManualReview
              ? "Your verification is being reviewed by our team. This usually takes 1-24 hours."
              : "Your verification is being processed. Please wait..."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Status</span>
            <Badge variant="secondary">
              {isManualReview ? "Manual Review" : "Processing"}
            </Badge>
          </div>
          {kycStatus.confidenceScore && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Match Score</span>
              <span>{formatConfidenceScore(kycStatus.confidenceScore)}</span>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button variant="outline" className="w-full" onClick={onRefresh}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh Status
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
