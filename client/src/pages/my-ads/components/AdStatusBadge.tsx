import { Badge } from "@/components/ui/badge";
import { CheckCircle, TrendingUp, Clock, XCircle, Pause } from "lucide-react";
import type { ProductWithAnalytics } from "../types";

interface AdStatusBadgeProps {
  product: ProductWithAnalytics;
}

export function AdStatusBadge({ product }: AdStatusBadgeProps) {
  if (product.isSold) {
    return (
      <Badge
        className="absolute top-2 left-2 bg-green-500"
        data-testid={`badge-sold-${product.id}`}
      >
        <CheckCircle className="h-3 w-3 mr-1" />
        Sold
      </Badge>
    );
  }

  if (product.isBoosted) {
    return (
      <Badge
        className="absolute top-2 left-2 bg-orange-500"
        data-testid={`badge-boosted-${product.id}`}
      >
        <TrendingUp className="h-3 w-3 mr-1" />
        Boosted
      </Badge>
    );
  }

  if (!product.isApproved && !product.isFlagged) {
    return (
      <Badge
        variant="secondary"
        className="absolute top-2 left-2"
        data-testid={`badge-pending-${product.id}`}
      >
        <Clock className="h-3 w-3 mr-1" />
        Pending
      </Badge>
    );
  }

  if (product.isFlagged) {
    return (
      <Badge
        variant="destructive"
        className="absolute top-2 left-2"
        data-testid={`badge-flagged-${product.id}`}
      >
        <XCircle className="h-3 w-3 mr-1" />
        Flagged
      </Badge>
    );
  }

  if (!product.isAvailable) {
    return (
      <Badge
        variant="outline"
        className="absolute top-2 left-2 bg-background/80"
        data-testid={`badge-paused-${product.id}`}
      >
        <Pause className="h-3 w-3 mr-1" />
        Paused
      </Badge>
    );
  }

  return null;
}
