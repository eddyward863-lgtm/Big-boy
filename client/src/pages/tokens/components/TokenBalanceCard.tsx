import { Card, CardContent } from "@/components/ui/card";
import { Coins, TrendingUp, TrendingDown, Gift, Zap } from "lucide-react";
import type { TokenWallet } from "../hooks/useTokens";

interface TokenBalanceCardProps {
  wallet: TokenWallet | undefined;
}

export function TokenBalanceCard({ wallet }: TokenBalanceCardProps) {
  return (
    <Card className="mb-6 bg-gradient-to-br from-amber-500/20 via-yellow-500/10 to-orange-500/5 border-amber-500/30">
      <CardContent className="pt-6">
        <div className="flex flex-col items-center text-center">
          <div className="rounded-full bg-amber-500/20 p-4 mb-4">
            <Coins className="h-10 w-10 text-amber-500" />
          </div>
          <p className="text-sm text-muted-foreground mb-1">Campus Tokens</p>
          <h2 className="text-5xl font-bold text-amber-500 flex items-center gap-2" data-testid="text-token-balance">
            <Zap className="h-8 w-8" />
            {(wallet?.balance ?? 0).toLocaleString()}
          </h2>
          <p className="text-xs text-muted-foreground mt-2">
            Use tokens for games, gifts & rewards
          </p>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="text-center p-3 rounded-md bg-green-500/10">
            <div className="flex items-center justify-center gap-1 text-green-500 mb-1">
              <TrendingUp className="h-4 w-4" />
              <span className="text-xs font-medium">Total Earned</span>
            </div>
            <p className="text-lg font-semibold">{(wallet?.totalEarned ?? 0).toLocaleString()}</p>
          </div>
          <div className="text-center p-3 rounded-md bg-red-500/10">
            <div className="flex items-center justify-center gap-1 text-red-500 mb-1">
              <TrendingDown className="h-4 w-4" />
              <span className="text-xs font-medium">Total Spent</span>
            </div>
            <p className="text-lg font-semibold">{(wallet?.totalSpent ?? 0).toLocaleString()}</p>
          </div>
          <div className="text-center p-3 rounded-md bg-purple-500/10">
            <div className="flex items-center justify-center gap-1 text-purple-500 mb-1">
              <Gift className="h-4 w-4" />
              <span className="text-xs font-medium">Gifts Sent</span>
            </div>
            <p className="text-lg font-semibold">{(wallet?.totalGifted ?? 0).toLocaleString()}</p>
          </div>
          <div className="text-center p-3 rounded-md bg-pink-500/10">
            <div className="flex items-center justify-center gap-1 text-pink-500 mb-1">
              <Gift className="h-4 w-4" />
              <span className="text-xs font-medium">Gifts Received</span>
            </div>
            <p className="text-lg font-semibold">{(wallet?.totalReceived ?? 0).toLocaleString()}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
