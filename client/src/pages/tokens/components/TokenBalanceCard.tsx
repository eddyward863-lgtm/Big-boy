import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Coins, TrendingUp, TrendingDown, Gift, Zap, Lock, Flame, Sparkles } from "lucide-react";
import type { TokenWallet } from "../hooks/useTokens";
import { useMyStakes, useTokenAnalytics } from "../hooks/useTokens";

interface TokenBalanceCardProps {
  wallet: TokenWallet | undefined;
}

export function TokenBalanceCard({ wallet }: TokenBalanceCardProps) {
  const { data: stakes } = useMyStakes();
  const { data: analytics } = useTokenAnalytics();
  
  const activeStakes = (stakes || []).filter(s => s.status === 'active');
  const totalStaked = activeStakes.reduce((sum, s) => sum + s.amount, 0);
  const totalExpectedRewards = activeStakes.reduce((sum, s) => sum + s.expectedReward, 0);

  return (
    <Card className="mb-6 overflow-visible relative border-amber-500/30">
      <div className="absolute inset-0 bg-gradient-to-br from-amber-500/30 via-yellow-500/20 to-orange-500/10 rounded-lg" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-orange-400/20 rounded-full blur-2xl" />
      
      <CardContent className="relative pt-8 pb-6">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="relative mb-4">
            <div className="absolute inset-0 animate-pulse bg-amber-400/30 rounded-full blur-xl" />
            <div className="relative rounded-full bg-gradient-to-br from-amber-400 to-orange-500 p-5 shadow-lg shadow-amber-500/30">
              <Coins className="h-12 w-12 text-white" />
            </div>
          </div>
          
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="secondary" className="text-xs bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20">
              <Sparkles className="h-3 w-3 mr-1" />
              Campus Tokens
            </Badge>
          </div>
          
          <div className="flex items-baseline gap-2 mt-2">
            <Zap className="h-8 w-8 text-amber-500" />
            <h2 className="text-6xl font-bold bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 bg-clip-text text-transparent" data-testid="text-token-balance">
              {(wallet?.balance ?? 0).toLocaleString()}
            </h2>
          </div>
          
          <p className="text-sm text-muted-foreground mt-2">
            Available Balance
          </p>
          
          {totalStaked > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
              <Badge variant="outline" className="text-xs bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20">
                <Lock className="h-3 w-3 mr-1" />
                {totalStaked.toLocaleString()} staked
              </Badge>
              <Badge variant="outline" className="text-xs bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20">
                <TrendingUp className="h-3 w-3 mr-1" />
                +{totalExpectedRewards.toLocaleString()} pending
              </Badge>
            </div>
          )}
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatBox
            icon={TrendingUp}
            label="Earned"
            value={wallet?.totalEarned ?? 0}
            color="green"
          />
          <StatBox
            icon={TrendingDown}
            label="Spent"
            value={wallet?.totalSpent ?? 0}
            color="red"
          />
          <StatBox
            icon={Gift}
            label="Gifted"
            value={wallet?.totalGifted ?? 0}
            color="purple"
          />
          <StatBox
            icon={Gift}
            label="Received"
            value={wallet?.totalReceived ?? 0}
            color="pink"
          />
        </div>
        
        {analytics && (
          <div className="mt-4 pt-4 border-t border-amber-500/10">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-xs text-muted-foreground">Circulating</p>
                <p className="text-sm font-medium">{analytics.circulatingSupply.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                  <Flame className="h-3 w-3 text-orange-500" /> Burned
                </p>
                <p className="text-sm font-medium">{analytics.totalBurned.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                  <Lock className="h-3 w-3 text-purple-500" /> Staked
                </p>
                <p className="text-sm font-medium">{analytics.totalStaked.toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface StatBoxProps {
  icon: typeof TrendingUp;
  label: string;
  value: number;
  color: "green" | "red" | "purple" | "pink";
}

function StatBox({ icon: Icon, label, value, color }: StatBoxProps) {
  const colorClasses = {
    green: { bg: "bg-green-500/10", text: "text-green-500" },
    red: { bg: "bg-red-500/10", text: "text-red-500" },
    purple: { bg: "bg-purple-500/10", text: "text-purple-500" },
    pink: { bg: "bg-pink-500/10", text: "text-pink-500" },
  };
  
  return (
    <div className={`text-center p-3 rounded-lg ${colorClasses[color].bg}`}>
      <div className={`flex items-center justify-center gap-1 mb-1 ${colorClasses[color].text}`}>
        <Icon className="h-3 w-3" />
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="text-sm font-semibold">{value.toLocaleString()}</p>
    </div>
  );
}
