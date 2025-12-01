import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QUICK_AIRTIME_AMOUNTS } from "../constants";

interface AirtimeSectionProps {
  amount: string;
  onAmountChange: (amount: string) => void;
}

export function AirtimeSection({ amount, onAmountChange }: AirtimeSectionProps) {
  return (
    <div className="mt-4">
      <Card>
        <CardHeader>
          <CardTitle>Buy Airtime</CardTitle>
          <CardDescription>
            Enter the amount of airtime you want to purchase
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium mb-2 block">Amount (₦)</label>
              <Input
                type="number"
                inputMode="numeric"
                placeholder="Enter amount (50 - 50,000)"
                value={amount}
                onChange={(e) => onAmountChange(e.target.value)}
                onKeyDown={(e) => {
                  if (["e", "E", "+", "-", "."].includes(e.key)) {
                    e.preventDefault();
                  }
                }}
                min={50}
                max={50000}
                step={1}
                data-testid="input-airtime-amount"
              />
              {amount && (parseFloat(amount) < 50 || parseFloat(amount) > 50000) && (
                <p className="text-sm text-destructive">Amount must be between ₦50 and ₦50,000</p>
              )}
            </div>
            
            <div className="flex flex-wrap gap-2">
              {QUICK_AIRTIME_AMOUNTS.map(quickAmount => (
                <Button
                  key={quickAmount}
                  variant={amount === quickAmount.toString() ? "default" : "outline"}
                  size="sm"
                  onClick={() => onAmountChange(quickAmount.toString())}
                  data-testid={`button-amount-${quickAmount}`}
                >
                  ₦{quickAmount.toLocaleString()}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
