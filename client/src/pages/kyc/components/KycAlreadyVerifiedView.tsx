import { CheckCircle2, Shield } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function KycAlreadyVerifiedView() {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-6">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
          <CardTitle>Already Verified</CardTitle>
          <CardDescription>
            Your identity has been verified. You have full access to all platform features.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <Badge variant="default" className="text-sm">
            <Shield className="mr-1 h-3 w-3" />
            Verified User
          </Badge>
        </CardContent>
      </Card>
    </div>
  );
}
