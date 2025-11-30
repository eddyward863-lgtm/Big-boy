import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy } from "lucide-react";
import { TIERS } from "../constants";
import type { TierInfo } from "../types";

interface TierBenefitsProps {
  currentTier: TierInfo;
}

export function TierBenefits({ currentTier }: TierBenefitsProps) {
  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5" />
          Tier Benefits
        </CardTitle>
        <CardDescription>Unlock higher tiers for better rewards</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TIERS.map((tier) => (
            <div 
              key={tier.name}
              className={`p-4 rounded-lg border-2 ${
                tier.name === currentTier.name 
                  ? `${tier.borderColor} ${tier.bgColor}` 
                  : "border-border"
              }`}
              data-testid={`tier-card-${tier.name.toLowerCase()}`}
            >
              <div className="flex items-center gap-2 mb-2">
                <Trophy className={`h-5 w-5 ${tier.color}`} />
                <span className={`font-semibold ${tier.color}`}>{tier.name}</span>
                {tier.name === currentTier.name && (
                  <Badge variant="secondary" className="text-xs ml-auto">Current</Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                {tier.minReferrals}+ referrals
              </p>
              <p className="text-lg font-bold">{tier.bonusMultiplier}x Bonus</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
