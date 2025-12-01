import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useDeposit, useSquadStatus } from "../hooks";
import { TestCardInfo } from "./TestCardInfo";

const PRESET_AMOUNTS = [500, 1000, 2000, 5000, 10000];

export function DepositForm() {
  const { toast } = useToast();
  const [depositAmount, setDepositAmount] = useState("");
  const depositMutation = useDeposit();
  const { data: squadStatus } = useSquadStatus();

  const handleDeposit = () => {
    const amount = parseFloat(depositAmount);
    if (isNaN(amount) || amount < 100) {
      toast({
        title: "Invalid amount",
        description: "Minimum deposit is 100 NGN",
        variant: "destructive",
      });
      return;
    }
    depositMutation.mutate(depositAmount);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Online Deposit</CardTitle>
        <CardDescription>
          Add funds to your wallet using card or bank transfer
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="deposit-amount">Amount (NGN)</Label>
          <Input
            id="deposit-amount"
            type="number"
            inputMode="numeric"
            placeholder="Enter amount (min 100)"
            value={depositAmount}
            onChange={(e) => setDepositAmount(e.target.value)}
            onKeyDown={(e) => {
              if (["e", "E", "+", "-", "."].includes(e.key)) {
                e.preventDefault();
              }
            }}
            min={100}
            step={1}
            data-testid="input-deposit-amount"
          />
          {depositAmount && parseFloat(depositAmount) < 100 && (
            <p className="text-sm text-destructive">Minimum deposit is 100 NGN</p>
          )}
        </div>
        <div className="flex gap-2 flex-wrap">
          {PRESET_AMOUNTS.map((amount) => (
            <Button
              key={amount}
              variant="outline"
              size="sm"
              onClick={() => setDepositAmount(amount.toString())}
              data-testid={`button-preset-${amount}`}
            >
              {amount.toLocaleString()}
            </Button>
          ))}
        </div>
        <Button
          onClick={handleDeposit}
          disabled={depositMutation.isPending}
          className="w-full"
          data-testid="button-deposit"
        >
          {depositMutation.isPending ? "Processing..." : "Deposit Now"}
        </Button>

        {squadStatus && <TestCardInfo squadStatus={squadStatus} />}
      </CardContent>
    </Card>
  );
}
