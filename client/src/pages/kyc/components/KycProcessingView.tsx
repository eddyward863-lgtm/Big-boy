import { Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export function KycProcessingView() {
  return (
    <Card>
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
        <CardTitle>Verifying Your Identity</CardTitle>
        <CardDescription>
          Please wait while we compare your selfie with your NIN photo...
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center">
        <Progress value={66} className="mb-4" />
        <p className="text-sm text-muted-foreground">
          This usually takes less than a minute
        </p>
      </CardContent>
    </Card>
  );
}
