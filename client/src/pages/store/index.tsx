import { useState, useMemo } from "react";
import { useParams, useSearch } from "wouter";
import {
  StoreHeader,
  ServiceTabs,
  PurchaseForm,
  URLStatusBanner,
  LoadingState,
  ErrorState,
  StoreFooter,
} from "./components";
import { useStoreConfig, useStorePlans, usePurchase, useUrlStatus } from "./hooks";
import { getStoreCustomStyles } from "./utils";
import type { DataPlan, ServiceTab, PurchaseFormData } from "./types";

export default function StorePage() {
  const params = useParams<{ subdomain: string }>();
  const subdomain = params.subdomain || "";
  const searchParams = useSearch();

  const [activeTab, setActiveTab] = useState<ServiceTab>("data");
  const [selectedNetwork, setSelectedNetwork] = useState<string>("all");
  const [selectedPlan, setSelectedPlan] = useState<DataPlan | null>(null);
  const [airtimeAmount, setAirtimeAmount] = useState<string>("");

  useUrlStatus(searchParams);

  const { storeConfig, isLoading: configLoading, error: configError } = useStoreConfig(subdomain);
  const { networks, isLoading: plansLoading, filterPlansByNetwork } = useStorePlans(subdomain, !!storeConfig);
  const { purchase, isPending: purchasePending } = usePurchase(subdomain);

  const filteredPlans = useMemo(() => {
    return filterPlansByNetwork(selectedNetwork);
  }, [filterPlansByNetwork, selectedNetwork]);

  const customStyles = useMemo(() => getStoreCustomStyles(storeConfig), [storeConfig]);

  const handlePurchaseSubmit = (formData: PurchaseFormData) => {
    purchase({
      serviceType: activeTab,
      planId: activeTab === "data" ? selectedPlan?.id : undefined,
      phoneNumber: formData.phoneNumber,
      email: formData.email || undefined,
      amount: activeTab === "airtime" ? parseFloat(airtimeAmount) : undefined,
    });
  };

  if (configLoading) {
    return <LoadingState />;
  }

  if (configError || !storeConfig) {
    return <ErrorState />;
  }

  return (
    <div className="min-h-screen bg-background" style={customStyles}>
      <StoreHeader storeConfig={storeConfig} />

      <main className="max-w-5xl mx-auto p-4 pb-24">
        {searchParams && <URLStatusBanner searchParams={searchParams} />}

        <div className="grid lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2">
            <ServiceTabs
              activeTab={activeTab}
              plans={filteredPlans}
              networks={networks}
              selectedNetwork={selectedNetwork}
              selectedPlan={selectedPlan}
              airtimeAmount={airtimeAmount}
              primaryColor={storeConfig.primaryColor}
              isPlansLoading={plansLoading}
              onTabChange={setActiveTab}
              onNetworkChange={setSelectedNetwork}
              onPlanSelect={setSelectedPlan}
              onAirtimeAmountChange={setAirtimeAmount}
            />
          </div>

          <div>
            <PurchaseForm
              serviceType={activeTab}
              selectedPlan={selectedPlan}
              airtimeAmount={airtimeAmount}
              primaryColor={storeConfig.primaryColor}
              isPending={purchasePending}
              onSubmit={handlePurchaseSubmit}
            />
          </div>
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}
