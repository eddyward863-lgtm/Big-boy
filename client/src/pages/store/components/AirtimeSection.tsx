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
            <div>
              <label className="text-sm font-medium mb-2 block">Amount (₦)</label>
              <Input
                type="number"
                placeholder="Enter amount (50 - 50,000)"
                value={amount}
                onChange={(e) => onAmountChange(e.target.value)}
                min={50}
                max={50000}
                data-testid="input-airtime-amount"
              />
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
