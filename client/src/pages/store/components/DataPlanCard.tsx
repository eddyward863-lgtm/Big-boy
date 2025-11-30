import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle } from "lucide-react";
import type { DataPlan } from "../types";

interface DataPlanCardProps {
  plan: DataPlan;
  isSelected: boolean;
  primaryColor: string;
  onSelect: (plan: DataPlan) => void;
}

export function DataPlanCard({ plan, isSelected, primaryColor, onSelect }: DataPlanCardProps) {
  return (
    <Card 
      className={`cursor-pointer transition-all ${
        isSelected 
          ? "ring-2 ring-offset-2 ring-primary" 
          : "hover-elevate"
      }`}
      onClick={() => onSelect(plan)}
      data-testid={`card-plan-${plan.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Badge variant="secondary" className="mb-2">
              {plan.network.toUpperCase()}
            </Badge>
            <h3 className="font-semibold">{plan.dataAmount}</h3>
            <p className="text-xs text-muted-foreground">{plan.validity}</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-lg" style={{ color: primaryColor }}>
              ₦{plan.sellingPrice.toLocaleString()}
            </p>
            {plan.marketPrice > plan.sellingPrice && (
              <p className="text-xs text-muted-foreground line-through">
                ₦{plan.marketPrice.toLocaleString()}
              </p>
            )}
          </div>
        </div>
        {isSelected && (
          <div className="mt-2 flex items-center gap-1 text-sm" style={{ color: primaryColor }}>
            <CheckCircle className="h-4 w-4" />
            Selected
          </div>
        )}
      </CardContent>
    </Card>
  );
}
