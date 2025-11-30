import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wifi, Phone } from "lucide-react";
import { DataPlansGrid } from "./DataPlansGrid";
import { AirtimeSection } from "./AirtimeSection";
import type { DataPlan, ServiceTab } from "../types";

interface ServiceTabsProps {
  activeTab: ServiceTab;
  plans: DataPlan[];
  networks: string[];
  selectedNetwork: string;
  selectedPlan: DataPlan | null;
  airtimeAmount: string;
  primaryColor: string;
  isPlansLoading: boolean;
  onTabChange: (tab: ServiceTab) => void;
  onNetworkChange: (network: string) => void;
  onPlanSelect: (plan: DataPlan) => void;
  onAirtimeAmountChange: (amount: string) => void;
}

export function ServiceTabs({
  activeTab,
  plans,
  networks,
  selectedNetwork,
  selectedPlan,
  airtimeAmount,
  primaryColor,
  isPlansLoading,
  onTabChange,
  onNetworkChange,
  onPlanSelect,
  onAirtimeAmountChange,
}: ServiceTabsProps) {
  return (
    <Tabs value={activeTab} onValueChange={(v) => onTabChange(v as ServiceTab)}>
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="data" className="gap-2" data-testid="tab-data">
          <Wifi className="h-4 w-4" />
          Data
        </TabsTrigger>
        <TabsTrigger value="airtime" className="gap-2" data-testid="tab-airtime">
          <Phone className="h-4 w-4" />
          Airtime
        </TabsTrigger>
      </TabsList>

      <TabsContent value="data">
        <DataPlansGrid
          plans={plans}
          networks={networks}
          selectedNetwork={selectedNetwork}
          selectedPlan={selectedPlan}
          primaryColor={primaryColor}
          isLoading={isPlansLoading}
          onNetworkChange={onNetworkChange}
          onPlanSelect={onPlanSelect}
        />
      </TabsContent>

      <TabsContent value="airtime">
        <AirtimeSection
          amount={airtimeAmount}
          onAmountChange={onAirtimeAmountChange}
        />
      </TabsContent>
    </Tabs>
  );
}
