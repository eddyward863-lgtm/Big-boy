import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react";
import type { StudentVerificationRequest } from "@shared/schema";

interface VerificationStatusProps {
  verification: StudentVerificationRequest;
}

export function VerificationStatus({ verification }: VerificationStatusProps) {
  const getStatusConfig = () => {
    switch (verification.status) {
      case "approved":
        return {
          icon: CheckCircle,
          color: "text-green-600 dark:text-green-400",
          bgColor: "bg-green-50 dark:bg-green-950/30",
          borderColor: "border-green-200 dark:border-green-800",
          badgeVariant: "default" as const,
          badgeClass: "bg-green-600",
          title: "Verification Approved",
          description: "Your student ID has been verified. You now have access to all student features.",
        };
      case "rejected":
        return {
          icon: XCircle,
          color: "text-red-600 dark:text-red-400",
          bgColor: "bg-red-50 dark:bg-red-950/30",
          borderColor: "border-red-200 dark:border-red-800",
          badgeVariant: "destructive" as const,
          badgeClass: "",
          title: "Verification Rejected",
          description: verification.adminNote || "Your verification request was rejected. Please review the requirements and try again.",
        };
      default:
        return {
          icon: Clock,
          color: "text-yellow-600 dark:text-yellow-400",
          bgColor: "bg-yellow-50 dark:bg-yellow-950/30",
          borderColor: "border-yellow-200 dark:border-yellow-800",
          badgeVariant: "secondary" as const,
          badgeClass: "bg-yellow-600 text-white",
          title: "Verification Pending",
          description: "Your verification request is being reviewed. This typically takes 24-48 hours.",
        };
    }
  };

  const config = getStatusConfig();
  const StatusIcon = config.icon;

  return (
    <Card className={`${config.bgColor} ${config.borderColor}`} data-testid="card-verification-status">
      <CardHeader className="flex flex-row items-center gap-3 pb-2">
        <StatusIcon className={`h-6 w-6 ${config.color}`} />
        <div className="flex-1">
          <CardTitle className="text-lg flex items-center gap-2" data-testid="text-status-title">
            {config.title}
            <Badge 
              variant={config.badgeVariant} 
              className={config.badgeClass}
              data-testid="badge-verification-status"
            >
              {verification.status?.toUpperCase()}
            </Badge>
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground" data-testid="text-status-description">
          {config.description}
        </p>

        {verification.reviewedAt && (
          <p className="text-sm text-muted-foreground mt-2" data-testid="text-reviewed-at">
            Reviewed on: {new Date(verification.reviewedAt).toLocaleDateString()}
          </p>
        )}

        {verification.status === "pending" && (
          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <AlertCircle className="h-4 w-4" />
            <span data-testid="text-pending-info">
              Submitted on: {new Date(verification.createdAt!).toLocaleDateString()}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
