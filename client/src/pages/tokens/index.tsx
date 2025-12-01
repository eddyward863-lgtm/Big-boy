import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Clock, Gamepad2, Gift, Info, Zap, Wallet2 } from "lucide-react";
import { useTokenWallet } from "./hooks";
import { TokenBalanceCard, TokenTransactionHistory, BuyTokensCard, SendGiftCard, CashoutCard } from "./components";
import { Link } from "wouter";

export default function TokensPage() {
  const { data: wallet, isLoading } = useTokenWallet();

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-48 w-full mb-6" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="h-8 w-8 text-amber-500" />
          <h1 className="text-3xl font-bold">Campus Tokens</h1>
        </div>
        <p className="text-muted-foreground">
          Your tokens for games, gifts, and rewards on campus
        </p>
      </div>

      <TokenBalanceCard wallet={wallet} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Link href="/games">
          <Card className="hover-elevate cursor-pointer border-primary/20">
            <CardContent className="pt-6 text-center">
              <Gamepad2 className="h-8 w-8 mx-auto mb-2 text-primary" />
              <p className="font-medium">Play Games</p>
              <p className="text-xs text-muted-foreground">Use tokens to stake & win</p>
            </CardContent>
          </Card>
        </Link>
        <Card className="hover-elevate cursor-pointer border-pink-500/20">
          <CardContent className="pt-6 text-center">
            <Gift className="h-8 w-8 mx-auto mb-2 text-pink-500" />
            <p className="font-medium">Send Gifts</p>
            <p className="text-xs text-muted-foreground">Gift tokens to creators</p>
          </CardContent>
        </Card>
        <Card className="border-muted">
          <CardContent className="pt-6 text-center">
            <div className="flex items-center justify-center gap-1 mb-2">
              <Info className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="font-medium">Token Rate</p>
            <p className="text-xs text-muted-foreground">10 Tokens = N1</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="buy" className="mb-8">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="buy" data-testid="tab-buy-tokens">
            <Plus className="h-4 w-4 mr-2" />
            Buy
          </TabsTrigger>
          <TabsTrigger value="gift" data-testid="tab-send-gift">
            <Gift className="h-4 w-4 mr-2" />
            Send Gift
          </TabsTrigger>
          <TabsTrigger value="cashout" data-testid="tab-cashout">
            <Wallet2 className="h-4 w-4 mr-2" />
            Cashout
          </TabsTrigger>
          <TabsTrigger value="history" data-testid="tab-token-history">
            <Clock className="h-4 w-4 mr-2" />
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="buy">
          <BuyTokensCard />
        </TabsContent>

        <TabsContent value="gift">
          <SendGiftCard />
        </TabsContent>

        <TabsContent value="cashout">
          <CashoutCard />
        </TabsContent>

        <TabsContent value="history">
          <TokenTransactionHistory />
        </TabsContent>
      </Tabs>

      <Card className="bg-amber-500/5 border-amber-500/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Info className="h-4 w-4" />
            About Campus Tokens
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>Campus Tokens are virtual points used for entertainment and social features:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Play skill-based games and win tokens from other players</li>
            <li>Send appreciation gifts to content creators</li>
            <li>Purchase airtime and data bundles</li>
            <li>Creators can cash out tokens monthly (minimum 50,000 tokens)</li>
          </ul>
          <p className="text-xs mt-4">
            Tokens are not currency and have no monetary value outside the platform.
            By using tokens, you agree to our Terms of Service.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
