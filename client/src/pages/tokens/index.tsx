import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Plus, 
  Clock, 
  Gamepad2, 
  Gift, 
  Info, 
  Zap, 
  Wallet2, 
  BarChart3, 
  Lock, 
  Flame,
  TrendingUp
} from "lucide-react";
import { useTokenWallet } from "./hooks";
import { 
  TokenBalanceCard, 
  TokenTransactionHistory, 
  BuyTokensCard, 
  SendGiftCard, 
  CashoutCard,
  StakingCard,
  MyStakesCard,
  TokenAnalyticsCard,
  SupplyChart,
  BurnTokensDialog
} from "./components";
import { Link } from "wouter";

export default function TokensPage() {
  const { data: wallet, isLoading } = useTokenWallet();
  const [activeTab, setActiveTab] = useState("overview");

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-12 w-64 mb-4" />
        <Skeleton className="h-4 w-96 mb-8" />
        <Skeleton className="h-64 w-full mb-6" />
        <Skeleton className="h-12 w-full mb-4" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-500/20">
              <Zap className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Token Bank</h1>
              <p className="text-muted-foreground text-sm">
                Manage your campus tokens for games, gifts & rewards
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/games">
              <Button variant="outline" size="sm" data-testid="link-play-games">
                <Gamepad2 className="h-4 w-4 mr-2" />
                Play Games
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <TokenBalanceCard wallet={wallet} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <Card 
          className="hover-elevate cursor-pointer border-green-500/20" 
          data-testid="quick-action-buy"
          onClick={() => setActiveTab("buy")}
        >
          <CardContent className="pt-5 pb-4 text-center">
            <div className="inline-flex items-center justify-center p-2 rounded-full bg-green-500/10 mb-2">
              <Plus className="h-5 w-5 text-green-500" />
            </div>
            <p className="font-medium text-sm">Buy Tokens</p>
            <p className="text-xs text-muted-foreground">Add more</p>
          </CardContent>
        </Card>
        <Card 
          className="hover-elevate cursor-pointer border-pink-500/20" 
          data-testid="quick-action-gifts"
          onClick={() => setActiveTab("gift")}
        >
          <CardContent className="pt-5 pb-4 text-center">
            <div className="inline-flex items-center justify-center p-2 rounded-full bg-pink-500/10 mb-2">
              <Gift className="h-5 w-5 text-pink-500" />
            </div>
            <p className="font-medium text-sm">Send Gifts</p>
            <p className="text-xs text-muted-foreground">To creators</p>
          </CardContent>
        </Card>
        <Card 
          className="hover-elevate cursor-pointer border-purple-500/20" 
          data-testid="quick-action-stake"
          onClick={() => setActiveTab("stake")}
        >
          <CardContent className="pt-5 pb-4 text-center">
            <div className="inline-flex items-center justify-center p-2 rounded-full bg-purple-500/10 mb-2">
              <Lock className="h-5 w-5 text-purple-500" />
            </div>
            <p className="font-medium text-sm">Stake Tokens</p>
            <p className="text-xs text-muted-foreground">Earn APY</p>
          </CardContent>
        </Card>
        <Card className="border-muted" data-testid="info-token-rate">
          <CardContent className="pt-5 pb-4 text-center">
            <div className="inline-flex items-center justify-center p-2 rounded-full bg-muted mb-2">
              <Info className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="font-medium text-sm">Token Rate</p>
            <p className="text-xs text-muted-foreground">10 Tokens = N1</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
        <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 h-auto gap-1 p-1">
          <TabsTrigger value="overview" className="text-xs md:text-sm" data-testid="tab-overview">
            <BarChart3 className="h-4 w-4 mr-1 md:mr-2" />
            <span className="hidden md:inline">Overview</span>
            <span className="md:hidden">Stats</span>
          </TabsTrigger>
          <TabsTrigger value="buy" className="text-xs md:text-sm" data-testid="tab-buy-tokens">
            <Plus className="h-4 w-4 mr-1 md:mr-2" />
            Buy
          </TabsTrigger>
          <TabsTrigger value="gift" className="text-xs md:text-sm" data-testid="tab-send-gift">
            <Gift className="h-4 w-4 mr-1 md:mr-2" />
            Gift
          </TabsTrigger>
          <TabsTrigger value="cashout" className="text-xs md:text-sm" data-testid="tab-cashout">
            <Wallet2 className="h-4 w-4 mr-1 md:mr-2" />
            Cashout
          </TabsTrigger>
          <TabsTrigger value="stake" className="text-xs md:text-sm" data-testid="tab-stake">
            <Lock className="h-4 w-4 mr-1 md:mr-2" />
            Stake
          </TabsTrigger>
          <TabsTrigger value="history" className="text-xs md:text-sm" data-testid="tab-token-history">
            <Clock className="h-4 w-4 mr-1 md:mr-2" />
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <TokenAnalyticsCard />
          <SupplyChart days={7} />
          
          <Card className="bg-gradient-to-br from-amber-500/5 to-orange-500/5 border-amber-500/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Info className="h-4 w-4" />
                About Campus Tokens
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>Campus Tokens are virtual points for entertainment and social features:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Play skill-based games and win tokens from other players</li>
                <li>Send appreciation gifts to content creators</li>
                <li>Stake tokens to earn APY rewards</li>
                <li>Creators can cash out tokens monthly (minimum 50,000 tokens)</li>
              </ul>
              <p className="text-xs mt-4">
                Tokens are not currency and have no monetary value outside the platform.
                By using tokens, you agree to our Terms of Service.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="buy" className="mt-6">
          <BuyTokensCard />
        </TabsContent>

        <TabsContent value="gift" className="mt-6">
          <SendGiftCard />
        </TabsContent>

        <TabsContent value="cashout" className="mt-6">
          <CashoutCard />
        </TabsContent>

        <TabsContent value="stake" className="space-y-6 mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <StakingCard />
            <MyStakesCard />
          </div>
          
          <Card className="border-orange-500/20 bg-orange-500/5">
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 pb-2">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-full bg-orange-500/10">
                  <Flame className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <CardTitle className="text-base">Burn Tokens</CardTitle>
                  <CardDescription className="text-xs">
                    Permanently remove tokens from circulation
                  </CardDescription>
                </div>
              </div>
              <BurnTokensDialog 
                trigger={
                  <Button variant="outline" size="sm" className="border-orange-500/30 text-orange-600 dark:text-orange-400" data-testid="button-open-burn-dialog">
                    <Flame className="h-4 w-4 mr-2" />
                    Burn Tokens
                  </Button>
                }
              />
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>
                Burning tokens helps reduce the total supply and increases scarcity. 
                This action is permanent and cannot be undone.
              </p>
            </CardContent>
          </Card>
          
          <Card className="border-green-500/20 bg-green-500/5">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-full bg-green-500/10">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <CardTitle className="text-base">Staking Benefits</CardTitle>
                  <CardDescription className="text-xs">Why stake your tokens?</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="p-3 rounded-lg bg-background/50">
                  <Badge variant="secondary" className="mb-2 bg-green-500/10 text-green-600 dark:text-green-400">
                    Passive Income
                  </Badge>
                  <p className="text-sm text-muted-foreground">
                    Earn up to 25% APY on staked tokens
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-background/50">
                  <Badge variant="secondary" className="mb-2 bg-purple-500/10 text-purple-600 dark:text-purple-400">
                    Lock & Grow
                  </Badge>
                  <p className="text-sm text-muted-foreground">
                    Longer lock periods offer higher rewards
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-background/50">
                  <Badge variant="secondary" className="mb-2 bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    Flexible Options
                  </Badge>
                  <p className="text-sm text-muted-foreground">
                    Choose from 30, 60, or 90 day periods
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <TokenTransactionHistory />
        </TabsContent>
      </Tabs>
    </div>
  );
}
