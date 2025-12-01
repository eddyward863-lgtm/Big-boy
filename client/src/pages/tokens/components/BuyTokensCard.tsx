import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Coins, CreditCard, Loader2, Wallet, AlertCircle, ExternalLink } from "lucide-react";
import { useTokenConfig } from "../hooks/useTokens";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

const PRESET_AMOUNTS = [500, 1000, 2500, 5000, 10000];
const NAIRA_TO_TOKEN_RATE = 10;

interface PurchaseStatus {
  squadConfigured: boolean;
  nairaBalance: number;
  conversionRate: number;
  minimumPurchase: number;
  methods: string[];
}

export function BuyTokensCard() {
  const [amount, setAmount] = useState<number>(1000);
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'squad'>('wallet');
  const { toast } = useToast();
  const { data: config } = useTokenConfig();

  const { data: purchaseStatus, isLoading: statusLoading } = useQuery<PurchaseStatus>({
    queryKey: ["/api/tokens/purchase-status"],
  });

  const buyWithWalletMutation = useMutation({
    mutationFn: async (tokenAmount: number) => {
      const res = await apiRequest("POST", "/api/tokens/buy-with-wallet", { tokenAmount });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/wallet"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/purchase-status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
    },
  });

  const buyWithPaymentMutation = useMutation({
    mutationFn: async (tokenAmount: number) => {
      const res = await apiRequest("POST", "/api/tokens/buy-with-payment", { tokenAmount });
      return res.json();
    },
  });

  const handlePurchase = async () => {
    try {
      if (paymentMethod === 'wallet') {
        const result = await buyWithWalletMutation.mutateAsync(amount);
        toast({
          title: "Tokens Purchased!",
          description: result.message || `${amount.toLocaleString()} tokens have been added to your wallet`,
        });
        setAmount(1000);
      } else {
        const result = await buyWithPaymentMutation.mutateAsync(amount);
        if (result.checkoutUrl) {
          window.location.href = result.checkoutUrl;
        }
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Purchase Failed",
        description: error.message || "Please try again later",
      });
    }
  };

  const nairaEquivalent = amount / NAIRA_TO_TOKEN_RATE;
  const hasWalletBalance = (purchaseStatus?.nairaBalance || 0) >= nairaEquivalent;
  const canUseWallet = purchaseStatus?.methods?.includes('wallet');
  const canUseSquad = purchaseStatus?.methods?.includes('squad');
  const isPending = buyWithWalletMutation.isPending || buyWithPaymentMutation.isPending;

  if (statusLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Coins className="h-5 w-5 text-amber-500" />
          Buy Campus Tokens
        </CardTitle>
        <CardDescription>
          Add tokens to your wallet. 10 tokens = N1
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
              {preset >= 1000 ? `${preset/1000}K` : preset}
            </Button>
          ))}
        </div>

        <div className="space-y-2">
          <Label htmlFor="amount">Token Amount</Label>
          <Input
            id="amount"
            type="number"
            inputMode="numeric"
            value={amount}
            onChange={(e) => setAmount(Math.max(100, parseInt(e.target.value) || 0))}
            onKeyDown={(e) => {
              if (["e", "E", "+", "-", "."].includes(e.key)) {
                e.preventDefault();
              }
            }}
            min={100}
            step={100}
            data-testid="input-token-amount"
          />
          {amount < 100 && (
            <p className="text-sm text-destructive">Minimum purchase is 100 tokens</p>
          )}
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

        {canUseWallet || canUseSquad ? (
          <Tabs 
            value={paymentMethod} 
            onValueChange={(v) => setPaymentMethod(v as 'wallet' | 'squad')}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="wallet" disabled={!canUseWallet}>
                <Wallet className="h-4 w-4 mr-2" />
                Wallet
              </TabsTrigger>
              <TabsTrigger value="squad" disabled={!canUseSquad}>
                <CreditCard className="h-4 w-4 mr-2" />
                Pay Now
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="wallet" className="space-y-3 mt-3">
              {canUseWallet && (
                <div className="flex justify-between items-center text-sm bg-muted/30 rounded-md p-3">
                  <span className="text-muted-foreground">Wallet Balance:</span>
                  <span className={`font-medium ${hasWalletBalance ? 'text-green-600' : 'text-destructive'}`}>
                    N{(purchaseStatus?.nairaBalance || 0).toLocaleString()}
                  </span>
                </div>
              )}
              {!hasWalletBalance && canUseWallet && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Insufficient balance. You need N{nairaEquivalent.toLocaleString()} but have N{(purchaseStatus?.nairaBalance || 0).toLocaleString()}.
                  </AlertDescription>
                </Alert>
              )}
            </TabsContent>
            
            <TabsContent value="squad" className="space-y-3 mt-3">
              <div className="text-sm text-muted-foreground text-center">
                You'll be redirected to our secure payment page
              </div>
            </TabsContent>
          </Tabs>
        ) : (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Payment is currently unavailable. Please fund your wallet or contact support.
            </AlertDescription>
          </Alert>
        )}

        <Button 
          onClick={handlePurchase} 
          className="w-full" 
          size="lg"
          disabled={
            isPending || 
            amount < 100 || 
            (paymentMethod === 'wallet' && !hasWalletBalance) ||
            (!canUseWallet && !canUseSquad)
          }
          data-testid="button-buy-tokens"
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : paymentMethod === 'squad' ? (
            <>
              <ExternalLink className="mr-2 h-4 w-4" />
              Pay N{nairaEquivalent.toLocaleString()}
            </>
          ) : (
            <>
              <Coins className="mr-2 h-4 w-4" />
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
