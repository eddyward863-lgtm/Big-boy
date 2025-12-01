import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useStakingOptions, useStakeTokens, useTokenWallet } from "../hooks/useTokens";
import { Lock, TrendingUp, AlertCircle } from "lucide-react";

export function StakingCard() {
  const [amount, setAmount] = useState("");
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  
  const { toast } = useToast();
  const { data: wallet } = useTokenWallet();
  const { data: stakingInfo, isLoading } = useStakingOptions();
  const stakeMutation = useStakeTokens();

  const numAmount = parseInt(amount) || 0;
  const selectedOption = stakingInfo?.options.find(o => o.durationDays === selectedDuration);
  const expectedReward = selectedOption 
    ? Math.floor(numAmount * (selectedOption.apy / 100) * (selectedOption.durationDays / 365))
    : 0;

  const canStake = numAmount >= (stakingInfo?.minimumStake || 100) && 
                   numAmount <= (wallet?.balance || 0) && 
                   selectedDuration !== null;

  const handleStake = async () => {
    if (!canStake || !selectedDuration) return;
    
    try {
      const result = await stakeMutation.mutateAsync({ 
        amount: numAmount, 
        durationDays: selectedDuration 
      });
      
      toast({
        title: "Tokens Staked",
        description: result.message,
      });
      
      setAmount("");
      setSelectedDuration(null);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Staking Failed",
        description: error.message || "Failed to stake tokens",
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-48" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-40 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="staking-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lock className="h-5 w-5 text-purple-500" />
          Stake Tokens
        </CardTitle>
        <CardDescription>
          Lock your tokens to earn APY rewards. Early unstaking incurs a {stakingInfo?.earlyUnstakePenalty}% penalty.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-2">
          <Label htmlFor="stake-amount">Amount to Stake</Label>
          <Input
            id="stake-amount"
            type="number"
            min={stakingInfo?.minimumStake || 100}
            max={wallet?.balance || 0}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={`Min: ${stakingInfo?.minimumStake || 100}`}
            data-testid="input-stake-amount"
          />
          <p className="text-xs text-muted-foreground">
            Available: {wallet?.balance?.toLocaleString() || 0} tokens
          </p>
        </div>

        <div className="grid gap-3">
          <Label>Select Staking Period</Label>
          <RadioGroup
            value={selectedDuration?.toString() || ""}
            onValueChange={(value) => setSelectedDuration(parseInt(value))}
          >
            {stakingInfo?.options.map((option) => (
              <div key={option.durationDays} className="flex items-center">
                <RadioGroupItem 
                  value={option.durationDays.toString()} 
                  id={`duration-${option.durationDays}`}
                  data-testid={`radio-duration-${option.durationDays}`}
                />
                <Label 
                  htmlFor={`duration-${option.durationDays}`} 
                  className="flex items-center justify-between flex-1 ml-3 cursor-pointer p-3 rounded-md border hover-elevate"
                >
                  <span className="font-medium">{option.label}</span>
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    {option.apy}% APY
                  </Badge>
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        {numAmount > 0 && selectedOption && (
          <div className="p-4 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              <span className="font-medium text-purple-900 dark:text-purple-100">Expected Returns</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <p className="text-muted-foreground">You stake:</p>
                <p className="font-medium">{numAmount.toLocaleString()} tokens</p>
              </div>
              <div>
                <p className="text-muted-foreground">You receive:</p>
                <p className="font-medium text-green-600 dark:text-green-400">
                  {(numAmount + expectedReward).toLocaleString()} tokens
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Reward:</p>
                <p className="font-medium text-purple-600 dark:text-purple-400">
                  +{expectedReward.toLocaleString()} tokens
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Lock period:</p>
                <p className="font-medium">{selectedOption.durationDays} days</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 p-3 rounded-md bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <p className="text-xs">
            Early unstaking will forfeit rewards and incur a {stakingInfo?.earlyUnstakePenalty}% penalty on your principal.
          </p>
        </div>
      </CardContent>
      <CardFooter>
        <Button 
          className="w-full" 
          onClick={handleStake}
          disabled={!canStake || stakeMutation.isPending}
          data-testid="button-stake-tokens"
        >
          {stakeMutation.isPending ? (
            "Staking..."
          ) : (
            <>
              <Lock className="mr-2 h-4 w-4" />
              Stake {numAmount > 0 ? numAmount.toLocaleString() : ""} Tokens
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
