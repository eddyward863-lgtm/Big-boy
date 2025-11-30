import { Badge } from "@/components/ui/badge";

interface PriceDisplayProps {
  marketPrice: number;
  sellingPrice: number;
  savingsPercentage: number;
  size?: "default" | "large" | "small";
  showSavingsAmount?: boolean;
}

export function PriceDisplay({ 
  marketPrice, 
  sellingPrice, 
  savingsPercentage,
  size = "default",
  showSavingsAmount = false
}: PriceDisplayProps) {
  const textSize = size === "large" ? "text-xl" : size === "small" ? "text-sm" : "text-base";
  const badgeSize = size === "large" ? "text-sm" : "text-xs";
  const savingsAmount = marketPrice - sellingPrice;
  
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`font-bold ${textSize} text-foreground`}>
          ₦{sellingPrice.toLocaleString()}
        </span>
        {savingsPercentage > 0 && (
          <span className={`${size === "small" ? "text-xs" : "text-sm"} text-red-500 dark:text-red-400 line-through`}>
            ₦{marketPrice.toLocaleString()}
          </span>
        )}
      </div>
      {savingsPercentage > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="secondary" className={`${badgeSize} bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300`}>
            {savingsPercentage}% OFF
          </Badge>
          {showSavingsAmount && savingsAmount > 0 && (
            <span className="text-xs text-green-600 dark:text-green-400 font-medium">
              Save ₦{savingsAmount.toLocaleString()}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
