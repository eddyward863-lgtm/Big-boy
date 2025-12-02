import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Coins, CreditCard, Loader2, Wallet, AlertCircle, ExternalLink, Sparkles, Star, Zap, Gift, Edit3 } from "lucide-react";
import { useTokenConfig } from "../hooks/useTokens";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface TokenPackage {
  tokens: number;
  price: number;
  bonusPercentage: number;
  bonusTokens: number;
  badge?: 'popular' | 'best-value';
  isCustom?: boolean;
}

const TOKEN_PACKAGES: TokenPackage[] = [
  { tokens: 1000, price: 100, bonusPercentage: 0, bonusTokens: 0 },
  { tokens: 5000, price: 450, bonusPercentage: 10, bonusTokens: 500 },
  { tokens: 10000, price: 850, bonusPercentage: 15, bonusTokens: 1500 },
  { tokens: 50000, price: 4000, bonusPercentage: 20, bonusTokens: 10000, badge: 'popular' },
  { tokens: 100000, price: 7500, bonusPercentage: 25, bonusTokens: 25000 },
  { tokens: 200000, price: 14000, bonusPercentage: 30, bonusTokens: 60000 },
  { tokens: 500000, price: 32500, bonusPercentage: 35, bonusTokens: 175000 },
  { tokens: 800000, price: 48000, bonusPercentage: 40, bonusTokens: 320000, badge: 'best-value' },
];

interface PurchaseStatus {
  squadConfigured: boolean;
  nairaBalance: number;
  conversionRate: number;
  minimumPurchase: number;
  methods: string[];
}

function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString()}`;
}

function formatTokens(amount: number): string {
  if (amount >= 1000) {
    return `${(amount / 1000).toLocaleString()}K`;
  }
  return amount.toLocaleString();
}

// Calculate custom package pricing
function calculateCustomPackage(tokens: number): TokenPackage {
  const baseRate = 10; // 10 tokens per naira
  const price = Math.ceil(tokens / baseRate);
  
  // Calculate bonus based on amount
  let bonusPercentage = 0;
  if (tokens >= 500000) bonusPercentage = 35;
  else if (tokens >= 200000) bonusPercentage = 30;
  else if (tokens >= 100000) bonusPercentage = 25;
  else if (tokens >= 50000) bonusPercentage = 20;
  else if (tokens >= 10000) bonusPercentage = 15;
  else if (tokens >= 5000) bonusPercentage = 10;
  
  const bonusTokens = Math.floor(tokens * (bonusPercentage / 100));
  
  return {
    tokens,
    price,
    bonusPercentage,
    bonusTokens,
    isCustom: true,
  };
}

export function BuyTokensCard() {
  const [selectedPackage, setSelectedPackage] = useState<TokenPackage>(TOKEN_PACKAGES[3]); // Default to popular 50K
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'squad'>('wallet');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customAmount, setCustomAmount] = useState("");
  const { toast } = useToast();
  const { data: config } = useTokenConfig();

  const handleCustomAmountChange = (value: string) => {
    const numValue = parseInt(value.replace(/[^0-9]/g, ''), 10);
    if (!isNaN(numValue) && numValue > 0) {
      setCustomAmount(numValue.toString());
      if (numValue >= 1000) {
        setSelectedPackage(calculateCustomPackage(numValue));
      }
    } else if (value === '') {
      setCustomAmount('');
    }
  };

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
      const totalTokens = selectedPackage.tokens + selectedPackage.bonusTokens;
      if (paymentMethod === 'wallet') {
        const result = await buyWithWalletMutation.mutateAsync(totalTokens);
        toast({
          title: "Tokens Purchased!",
          description: result.message || `${totalTokens.toLocaleString()} tokens have been added to your wallet`,
        });
      } else {
        const result = await buyWithPaymentMutation.mutateAsync(totalTokens);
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

  const hasWalletBalance = (purchaseStatus?.nairaBalance || 0) >= selectedPackage.price;
  const canUseWallet = purchaseStatus?.methods?.includes('wallet');
  const canUseSquad = purchaseStatus?.methods?.includes('squad');
  const isPending = buyWithWalletMutation.isPending || buyWithPaymentMutation.isPending;
  const totalTokens = selectedPackage.tokens + selectedPackage.bonusTokens;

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
          Choose a package and get bonus tokens on larger purchases!
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {TOKEN_PACKAGES.map((pkg) => {
            const isSelected = selectedPackage.tokens === pkg.tokens && !selectedPackage.isCustom;
            return (
              <div
                key={pkg.tokens}
                onClick={() => {
                  setSelectedPackage(pkg);
                  setShowCustomInput(false);
                  setCustomAmount('');
                }}
                className={`relative cursor-pointer rounded-lg border-2 p-3 transition-all ${
                  isSelected
                    ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                    : 'border-border hover-elevate'
                }`}
                data-testid={`package-${pkg.tokens}`}
              >
                {pkg.badge === 'best-value' && (
                  <Badge 
                    className="absolute -top-2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] px-2"
                    data-testid="badge-best-value"
                  >
                    <Star className="h-3 w-3 mr-1" />
                    BEST VALUE
                  </Badge>
                )}
                {pkg.badge === 'popular' && (
                  <Badge 
                    className="absolute -top-2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0 text-[10px] px-2"
                    data-testid="badge-popular"
                  >
                    <Zap className="h-3 w-3 mr-1" />
                    POPULAR
                  </Badge>
                )}
                
                <div className="text-center space-y-2 pt-1">
                  <div className="flex items-center justify-center gap-1">
                    <Coins className="h-4 w-4 text-amber-500" />
                    <span className="font-bold text-lg" data-testid={`text-tokens-${pkg.tokens}`}>
                      {formatTokens(pkg.tokens)}
                    </span>
                  </div>
                  
                  <div className="text-xl font-bold text-primary" data-testid={`text-price-${pkg.tokens}`}>
                    {formatNaira(pkg.price)}
                  </div>
                  
                  {pkg.bonusPercentage > 0 ? (
                    <div className="space-y-1">
                      <Badge 
                        variant="secondary" 
                        className="bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20"
                        data-testid={`badge-bonus-${pkg.tokens}`}
                      >
                        <Sparkles className="h-3 w-3 mr-1" />
                        +{pkg.bonusPercentage}% BONUS
                      </Badge>
                      <div className="flex items-center justify-center gap-1 text-xs text-green-600 dark:text-green-400">
                        <Gift className="h-3 w-3" />
                        <span data-testid={`text-bonus-tokens-${pkg.tokens}`}>
                          +{pkg.bonusTokens.toLocaleString()} free
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-muted-foreground h-[44px] flex items-center justify-center">
                      Starter package
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom Amount Input */}
        <div className="space-y-3">
          <Button
            variant={showCustomInput || selectedPackage.isCustom ? "default" : "outline"}
            className="w-full"
            onClick={() => setShowCustomInput(!showCustomInput)}
            data-testid="button-custom-amount-toggle"
          >
            <Edit3 className="h-4 w-4 mr-2" />
            {showCustomInput || selectedPackage.isCustom ? "Custom Amount Selected" : "Enter Custom Amount"}
          </Button>
          
          {showCustomInput && (
            <div className="bg-muted/30 rounded-lg p-4 space-y-3 border border-border">
              <Label htmlFor="customTokenAmount" className="text-sm font-medium">
                Enter token amount (minimum 1,000)
              </Label>
              <div className="relative">
                <Coins className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-amber-500" />
                <Input
                  id="customTokenAmount"
                  type="text"
                  inputMode="numeric"
                  placeholder="e.g. 75000"
                  value={customAmount}
                  onChange={(e) => handleCustomAmountChange(e.target.value)}
                  className="pl-10"
                  data-testid="input-custom-token-amount"
                />
              </div>
              {customAmount && parseInt(customAmount) < 1000 && (
                <p className="text-xs text-destructive">Minimum amount is 1,000 tokens</p>
              )}
              {selectedPackage.isCustom && parseInt(customAmount) >= 1000 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Estimated price:</span>
                  <span className="font-bold text-primary">{formatNaira(selectedPackage.price)}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-lg p-4 space-y-3 border border-amber-500/20">
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">Base Tokens</span>
            <span className="font-medium">{selectedPackage.tokens.toLocaleString()}</span>
          </div>
          {selectedPackage.bonusTokens > 0 && (
            <div className="flex justify-between items-center text-sm">
              <span className="text-green-600 dark:text-green-400 flex items-center gap-1">
                <Gift className="h-3 w-3" />
                Bonus Tokens ({selectedPackage.bonusPercentage}%)
              </span>
              <span className="font-medium text-green-600 dark:text-green-400">
                +{selectedPackage.bonusTokens.toLocaleString()}
              </span>
            </div>
          )}
          <div className="border-t border-amber-500/20 pt-3 flex justify-between items-center">
            <div>
              <span className="font-semibold text-lg">Total Tokens</span>
              <p className="text-xs text-muted-foreground">You receive</p>
            </div>
            <span className="font-bold text-2xl text-primary" data-testid="text-total-tokens">
              {totalTokens.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-amber-500/20">
            <span className="font-medium">You Pay</span>
            <span className="font-bold text-xl" data-testid="text-final-price">
              {formatNaira(selectedPackage.price)}
            </span>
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
                    {formatNaira(purchaseStatus?.nairaBalance || 0)}
                  </span>
                </div>
              )}
              {!hasWalletBalance && canUseWallet && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Insufficient balance. You need {formatNaira(selectedPackage.price)} but have {formatNaira(purchaseStatus?.nairaBalance || 0)}.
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
              Pay {formatNaira(selectedPackage.price)}
            </>
          ) : (
            <>
              <Coins className="mr-2 h-4 w-4" />
              Buy {totalTokens.toLocaleString()} Tokens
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
