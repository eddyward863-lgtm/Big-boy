import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { NETWORKS } from "../constants";
import type { NetworkType } from "../types";

interface NetworkSelectorProps {
  selectedNetwork: NetworkType;
  onNetworkChange: (network: NetworkType) => void;
  variant?: "tabs" | "buttons";
  size?: "default" | "sm";
}

export function NetworkSelector({ 
  selectedNetwork, 
  onNetworkChange,
  variant = "tabs",
  size = "default"
}: NetworkSelectorProps) {
  if (variant === "buttons") {
    return (
      <div className="flex gap-1 flex-wrap">
        {NETWORKS.map((network) => (
          <Button
            key={network.id}
            variant={selectedNetwork === network.id ? "default" : "outline"}
            size={size}
            onClick={() => onNetworkChange(network.id)}
            className={selectedNetwork === network.id ? network.bgColor : ""}
            data-testid={`button-network-${network.id}`}
          >
            {network.displayName}
          </Button>
        ))}
      </div>
    );
  }

  return (
    <Tabs value={selectedNetwork} onValueChange={(v) => onNetworkChange(v as NetworkType)}>
      <TabsList className="grid w-full grid-cols-4 mb-6">
        {NETWORKS.map((network) => (
          <TabsTrigger 
            key={network.id} 
            value={network.id}
            data-testid={`tab-network-${network.id}`}
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs sm:text-sm"
          >
            <span className={`w-2 h-2 rounded-full ${network.color} mr-1 sm:mr-2`} />
            <span className="truncate">{network.displayName}</span>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
