import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle } from "lucide-react";
import type { TierInfo } from "../types";

interface TierCardProps {
  tier: TierInfo;
  isSelected: boolean;
  onSelect: () => void;
  disabled?: boolean;
}

export function TierCard({ tier, isSelected, onSelect, disabled }: TierCardProps) {
  const Icon = tier.icon;
  
  return (
    <Card 
      className={`relative cursor-pointer transition-all ${
        isSelected 
          ? "border-2 border-primary ring-2 ring-primary/20" 
          : "hover-elevate"
      } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      onClick={() => !disabled && onSelect()}
      data-testid={`card-tier-${tier.id}`}
    >
      {tier.popular && (
        <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-primary">
          Most Popular
        </Badge>
      )}
      <CardHeader className="text-center pt-6">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-xl">{tier.name}</CardTitle>
        <CardDescription>
          <span className="text-2xl font-bold text-foreground">₦{tier.price.toLocaleString()}</span>
          <span className="text-muted-foreground"> one-time</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Daily Limit</span>
          <span className="font-medium">{tier.dailyLimit}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Profit Margin</span>
          <Badge variant="secondary">{tier.profitMargin}</Badge>
        </div>
        <hr />
        <ul className="space-y-2">
          {tier.features.map((feature, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
              <span className="text-muted-foreground">{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button 
          className="w-full" 
          variant={isSelected ? "default" : "outline"}
          disabled={disabled}
          data-testid={`button-select-tier-${tier.id}`}
        >
          {isSelected ? "Selected" : "Select Plan"}
        </Button>
      </CardFooter>
    </Card>
  );
}
