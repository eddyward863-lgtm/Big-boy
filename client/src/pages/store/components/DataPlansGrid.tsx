import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { DataPlanCard } from "./DataPlanCard";
import type { DataPlan } from "../types";

interface DataPlansGridProps {
  plans: DataPlan[];
  networks: string[];
  selectedNetwork: string;
  selectedPlan: DataPlan | null;
  primaryColor: string;
  isLoading: boolean;
  onNetworkChange: (network: string) => void;
  onPlanSelect: (plan: DataPlan) => void;
}

export function DataPlansGrid({
  plans,
  networks,
  selectedNetwork,
  selectedPlan,
  primaryColor,
  isLoading,
  onNetworkChange,
  onPlanSelect,
}: DataPlansGridProps) {
  return (
    <div className="mt-4">
      <div className="mb-4">
        <Select value={selectedNetwork} onValueChange={onNetworkChange}>
          <SelectTrigger className="w-[180px]" data-testid="select-network">
            <SelectValue placeholder="Filter by network" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Networks</SelectItem>
            {networks.map(network => (
              <SelectItem key={network} value={network}>
                {network.toUpperCase()}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {plans.map(plan => (
            <DataPlanCard
              key={plan.id}
              plan={plan}
              isSelected={selectedPlan?.id === plan.id}
              primaryColor={primaryColor}
              onSelect={onPlanSelect}
            />
          ))}
        </div>
      )}
      
      {plans.length === 0 && !isLoading && (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No data plans available for this network.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
