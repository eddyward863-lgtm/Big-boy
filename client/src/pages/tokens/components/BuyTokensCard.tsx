import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Coins, CreditCard, Loader2 } from "lucide-react";
import { useDepositTokens, useTokenConfig } from "../hooks/useTokens";
import { useToast } from "@/hooks/use-toast";

const PRESET_AMOUNTS = [500, 1000, 2500, 5000, 10000];
const NAIRA_TO_TOKEN_RATE = 10;

export function BuyTokensCard() {
  const [amount, setAmount] = useState<number>(1000);
  const { toast } = useToast();
  const { data: config } = useTokenConfig();
  const depositMutation = useDepositTokens();

  const handleDeposit = async () => {
    try {
      const result = await depositMutation.mutateAsync(amount);
      toast({
        title: "Tokens Added!",
        description: result.message || `${amount} tokens have been added to your wallet`,
      });
      setAmount(1000);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Failed to add tokens",
        description: error.message || "Please try again later",
      });
    }
  };

  const nairaEquivalent = amount / NAIRA_TO_TOKEN_RATE;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Coins className="h-5 w-5 text-amber-500" />
          Buy Campus Tokens
        </CardTitle>
        <CardDescription>
          Add tokens to your wallet. 10 tokens = 1 Naira
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-5 gap-2">
          {PRESET_AMOUNTS.map((preset) => (
            <Button
              key={preset}
              variant={amount === preset ? "default" : "outline"}
              size="sm"
              onClick={() => setAmount(preset)}
              className="text-sm"
              data-testid={`button-preset-${preset}`}
            >
              {preset.toLocaleString()}
            </Button>
          ))}
        </div>

        <div className="space-y-2">
          <Label htmlFor="amount">Token Amount</Label>
          <Input
            id="amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(Math.max(100, parseInt(e.target.value) || 0))}
            min={100}
            step={100}
            data-testid="input-token-amount"
          />
        </div>

        <div className="bg-muted/50 rounded-lg p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tokens</span>
            <span className="font-medium">{amount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Naira Equivalent</span>
            <span className="font-medium">N{nairaEquivalent.toLocaleString()}</span>
          </div>
          <div className="border-t pt-2 flex justify-between">
            <span className="font-medium">You Pay</span>
            <span className="font-bold text-lg text-primary">N{nairaEquivalent.toLocaleString()}</span>
          </div>
        </div>

        <Button 
          onClick={handleDeposit} 
          className="w-full" 
          size="lg"
          disabled={depositMutation.isPending || amount < 100}
          data-testid="button-buy-tokens"
        >
          {depositMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <CreditCard className="mr-2 h-4 w-4" />
              Buy {amount.toLocaleString()} Tokens
            </>
          )}
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          Tokens are non-refundable and can only be used within the platform
        </p>
      </CardContent>
    </Card>
  );
}
