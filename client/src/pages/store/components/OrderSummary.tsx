import type { DataPlan, ServiceTab } from "../types";

interface OrderSummaryProps {
  serviceType: ServiceTab;
  selectedPlan: DataPlan | null;
  airtimeAmount: string;
}

export function OrderSummary({ serviceType, selectedPlan, airtimeAmount }: OrderSummaryProps) {
  return (
    <div className="border rounded-md p-3 bg-muted/50 space-y-2">
      <p className="text-sm font-medium">Order Summary</p>
      {serviceType === "data" && selectedPlan && (
        <>
          <div className="flex justify-between text-sm">
            <span>{selectedPlan.network.toUpperCase()} {selectedPlan.dataAmount}</span>
            <span className="font-medium">₦{selectedPlan.sellingPrice.toLocaleString()}</span>
          </div>
          <p className="text-xs text-muted-foreground">{selectedPlan.validity}</p>
        </>
      )}
      {serviceType === "airtime" && airtimeAmount && (
        <div className="flex justify-between text-sm">
          <span>Airtime</span>
          <span className="font-medium">₦{parseFloat(airtimeAmount).toLocaleString()}</span>
        </div>
      )}
      {!selectedPlan && serviceType === "data" && (
        <p className="text-sm text-muted-foreground">Select a data plan</p>
      )}
      {!airtimeAmount && serviceType === "airtime" && (
        <p className="text-sm text-muted-foreground">Enter airtime amount</p>
      )}
    </div>
  );
}
