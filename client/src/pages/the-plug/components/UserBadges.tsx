import { Badge } from "@/components/ui/badge";
import { BadgeCheck, Store } from "lucide-react";

interface BadgeProps {
  size?: "sm" | "md";
}

export function VerifiedBadge({ size = "sm" }: BadgeProps) {
  const sizeClasses = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  return (
    <div className="relative inline-flex">
      <BadgeCheck className={`${sizeClasses} text-primary fill-primary/10`} />
    </div>
  );
}

export function SellerBadge() {
  return (
    <Badge
      variant="outline"
      className="text-[10px] px-1.5 py-0 h-4 border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400 font-medium gap-0.5"
    >
      <Store className="h-2.5 w-2.5" />
      Seller
    </Badge>
  );
}

export function EKSUPlugBadge({ size = "sm" }: BadgeProps) {
  const sizeClasses = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  return (
    <div className="relative inline-flex">
      <BadgeCheck className={`${sizeClasses} text-amber-500 fill-amber-500/20`} />
    </div>
  );
}
