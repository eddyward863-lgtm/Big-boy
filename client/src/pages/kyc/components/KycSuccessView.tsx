import { CheckCircle2, Shield } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatConfidenceScore } from "../utils";
import type { KycVerification } from "../types";

interface KycSuccessViewProps {
  kycStatus: KycVerification | null;
}

export function KycSuccessView({ kycStatus }: KycSuccessViewProps) {
  return (
    <Card>
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
          <CheckCircle2 className="h-8 w-8 text-green-600" />
        </div>
        <CardTitle>Verification Successful!</CardTitle>
        <CardDescription>
          Your identity has been verified. You now have full access to all platform features.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <Badge variant="default" className="text-sm">
          <Shield className="mr-1 h-3 w-3" />
          Verified User
        </Badge>
        {kycStatus?.confidenceScore && (
          <p className="text-sm text-muted-foreground">
            Match confidence: {formatConfidenceScore(kycStatus.confidenceScore)}
          </p>
        )}
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button variant="outline" className="flex-1" asChild>
          <a href="/profile">View Profile</a>
        </Button>
        <Button className="flex-1" asChild>
          <a href="/products/new">Start Selling</a>
        </Button>
      </CardFooter>
    </Card>
  );
}
