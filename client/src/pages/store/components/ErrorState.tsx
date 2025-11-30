import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { XCircle } from "lucide-react";

export function ErrorState() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="max-w-md mx-4">
        <CardHeader className="text-center">
          <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <CardTitle>Store Not Found</CardTitle>
          <CardDescription>
            The store you're looking for doesn't exist or is not active.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <a href="/" className="text-primary underline">
            Visit EKSU Marketplace
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
