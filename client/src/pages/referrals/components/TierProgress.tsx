import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trophy } from "lucide-react";
import { TIERS } from "../constants";
import type { TierInfo } from "../types";

interface TierProgressProps {
  currentTier: TierInfo;
  nextTier: TierInfo | null;
  progressToNextTier: number;
  totalReferrals: number;
  referralsNeededForNextTier: number;
}

export function TierProgress({
  currentTier,
  nextTier,
  progressToNextTier,
  totalReferrals,
  referralsNeededForNextTier,
}: TierProgressProps) {
  return (
    <Card className={`mb-8 border-2 ${currentTier.borderColor}`}>
      <CardHeader className={`${currentTier.bgColor}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`rounded-full p-3 ${currentTier.bgColor}`}>
              <Trophy className={`h-8 w-8 ${currentTier.color}`} />
            </div>
            <div>
              <CardTitle className="flex items-center gap-2 flex-wrap">
                <span data-testid="text-current-tier">{currentTier.name} Tier</span>
                <Badge variant="secondary" className="text-xs">
                  {currentTier.bonusMultiplier}x Bonus
                </Badge>
              </CardTitle>
              <CardDescription>
                {nextTier 
                  ? `${referralsNeededForNextTier} more referral${referralsNeededForNextTier !== 1 ? 's' : ''} to reach ${nextTier.name}`
                  : "You've reached the highest tier!"
                }
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress to next tier</span>
            <span className="font-medium" data-testid="text-tier-progress">
              {totalReferrals} / {nextTier?.minReferrals || totalReferrals} referrals
            </span>
          </div>
          <Progress value={progressToNextTier} className="h-3" data-testid="progress-tier" />
          <div className="flex flex-wrap justify-between gap-2 pt-2">
            {TIERS.map((tier) => (
              <div 
                key={tier.name} 
                className={`flex items-center gap-1 text-xs ${
                  tier.name === currentTier.name ? tier.color + " font-semibold" : "text-muted-foreground"
                }`}
              >
                <Trophy className="h-3 w-3" />
                <span>{tier.name}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
