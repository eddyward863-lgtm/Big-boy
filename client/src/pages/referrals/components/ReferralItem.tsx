import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CheckCircle, Clock, ShoppingCart } from "lucide-react";
import { format } from "date-fns";
import type { ReferralWithUser } from "../types";

interface ReferralItemProps {
  referral: ReferralWithUser;
}

export function ReferralItem({ referral }: ReferralItemProps) {
  const statusConfig = {
    completed: {
      icon: CheckCircle,
      color: "text-green-500",
      badge: <Badge variant="default" className="bg-green-500 dark:bg-green-600">Paid</Badge>,
    },
    pending: {
      icon: Clock,
      color: "text-yellow-500",
      badge: <Badge variant="secondary">Pending</Badge>,
    },
  };

  const status = referral.bonusPaid ? "completed" : "pending";
  const config = statusConfig[status];
  
  const getUserDisplayName = () => {
    if (referral.referredUser?.firstName && referral.referredUser?.lastName) {
      return `${referral.referredUser.firstName} ${referral.referredUser.lastName}`;
    }
    if (referral.referredUser?.firstName) {
      return referral.referredUser.firstName;
    }
    if (referral.referredUser?.email) {
      return referral.referredUser.email.split('@')[0];
    }
    return "Unknown User";
  };

  const getAvatarInitials = () => {
    if (referral.referredUser?.firstName && referral.referredUser?.lastName) {
      return `${referral.referredUser.firstName[0]}${referral.referredUser.lastName[0]}`.toUpperCase();
    }
    if (referral.referredUser?.firstName) {
      return referral.referredUser.firstName.slice(0, 2).toUpperCase();
    }
    if (referral.referredUser?.email) {
      return referral.referredUser.email.slice(0, 2).toUpperCase();
    }
    return "??";
  };

  return (
    <div
      className="flex items-center justify-between gap-4 p-4 border rounded-lg"
      data-testid={`referral-item-${referral.id}`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <Avatar className="h-10 w-10 shrink-0">
          <AvatarFallback className="text-sm font-medium">
            {getAvatarInitials()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="font-medium truncate" data-testid={`text-referral-name-${referral.id}`}>
            {getUserDisplayName()}
          </p>
          <p className="text-sm text-muted-foreground">
            {referral.createdAt 
              ? format(new Date(referral.createdAt), "MMM d, yyyy")
              : "Date unknown"
            }
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {referral.referredUserMadePurchase && (
          <Badge variant="outline" className="gap-1">
            <ShoppingCart className="h-3 w-3" />
            Purchased
          </Badge>
        )}
        {config.badge}
        {referral.bonusAmount && referral.bonusPaid && (
          <span className="text-sm font-medium text-green-600 dark:text-green-400">
            +₦{parseFloat(referral.bonusAmount).toLocaleString()}
          </span>
        )}
      </div>
    </div>
  );
}
