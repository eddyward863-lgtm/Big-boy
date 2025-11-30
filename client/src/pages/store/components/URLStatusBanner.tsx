import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, XCircle } from "lucide-react";
import { parseUrlStatusParams } from "../utils";

interface URLStatusBannerProps {
  searchParams: string;
}

export function URLStatusBanner({ searchParams }: URLStatusBannerProps) {
  const { status, message, reference } = parseUrlStatusParams(searchParams);

  if (!status) return null;

  const isSuccess = status === "success";

  return (
    <Card className={`${isSuccess ? "border-green-500 bg-green-50 dark:bg-green-950" : "border-destructive bg-destructive/10"}`}>
      <CardContent className="py-4">
        <div className="flex items-center gap-3">
          {isSuccess ? (
            <CheckCircle className="h-6 w-6 text-green-600" />
          ) : (
            <XCircle className="h-6 w-6 text-destructive" />
          )}
          <div>
            <p className="font-medium">
              {isSuccess ? "Purchase Successful!" : "Purchase Failed"}
            </p>
            {message && (
              <p className="text-sm text-muted-foreground">
                {message.replace(/\+/g, " ")}
              </p>
            )}
            {reference && isSuccess && (
              <p className="text-xs text-muted-foreground mt-1">
                Reference: {reference}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
