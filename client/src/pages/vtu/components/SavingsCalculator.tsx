import { TrendingDown } from "lucide-react";

interface SavingsCalculatorProps {
  marketPrice: number;
  sellingPrice: number;
}

export function SavingsCalculator({ 
  marketPrice, 
  sellingPrice 
}: SavingsCalculatorProps) {
  const savingsPerUnit = marketPrice - sellingPrice;
  const monthlySavings = savingsPerUnit * 10;
  const yearlySavings = monthlySavings * 12;
  const savingsPercentage = Math.round((savingsPerUnit / marketPrice) * 100);
  
  return (
    <div className="p-4 rounded-lg bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-900/10 border border-green-200 dark:border-green-800">
      <div className="flex items-center gap-2 mb-3">
        <div className="h-8 w-8 rounded-full bg-green-500/20 flex items-center justify-center">
          <TrendingDown className="h-4 w-4 text-green-600 dark:text-green-400" />
        </div>
        <h4 className="font-semibold text-green-800 dark:text-green-300">See Your Savings</h4>
      </div>
      
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Network Direct Price:</span>
          <span className="font-medium line-through text-red-500">₦{marketPrice.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Our Price:</span>
          <span className="font-bold text-green-600 dark:text-green-400">₦{sellingPrice.toLocaleString()}</span>
        </div>
        <div className="border-t border-green-200 dark:border-green-700 my-2" />
        <div className="flex justify-between">
          <span className="text-muted-foreground">You Save:</span>
          <span className="font-bold text-green-600 dark:text-green-400">₦{savingsPerUnit.toLocaleString()} ({savingsPercentage}%)</span>
        </div>
        
        <div className="mt-4 pt-3 border-t border-green-200 dark:border-green-700">
          <p className="text-xs text-muted-foreground mb-2">If you buy 10 times monthly:</p>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-white dark:bg-background/50 rounded p-2 text-center">
              <div className="text-xs text-muted-foreground">Monthly</div>
              <div className="font-bold text-green-600 dark:text-green-400">₦{monthlySavings.toLocaleString()}</div>
            </div>
            <div className="bg-white dark:bg-background/50 rounded p-2 text-center">
              <div className="text-xs text-muted-foreground">Yearly</div>
              <div className="font-bold text-green-600 dark:text-green-400">₦{yearlySavings.toLocaleString()}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
