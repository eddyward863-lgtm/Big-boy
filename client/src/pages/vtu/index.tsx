import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearch, useLocation, Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { 
  Wallet, Signal, Phone, Receipt, Calendar, Gift, Users, 
  UserPlus, Store, Award, History, Star, Plus
} from "lucide-react";
import { RewardsCenter } from "@/components/features/RewardsCenter";
import { TierSelectionView, ResellerDashboard } from "../reseller";
import { 
  DataPurchaseSection,
  AirtimePurchaseSection,
  ScheduleList,
  GiftDataList,
  BulkPurchaseForm,
  BeneficiaryList,
  TransactionHistory,
  BillsSection
} from "./components";
import type { ServiceType, WalletType, ResellerSite } from "./types";

export default function VtuPage() {
  const [serviceType, setServiceType] = useState<ServiceType>("data");
  const searchString = useSearch();
  const [, setLocation] = useLocation();

  const { data: wallet, isLoading: walletLoading } = useQuery<WalletType>({
    queryKey: ["/api/wallet"],
  });

  const { data: resellerSite, isLoading: resellerLoading } = useQuery<ResellerSite | null>({
    queryKey: ["/api/reseller"],
    enabled: serviceType === "reseller",
  });

  const walletBalance = wallet?.balance ? parseFloat(wallet.balance) : 0;

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const tabParam = params.get("tab");
    if (tabParam && ["data", "airtime", "bills", "schedule", "gift", "bulk", "beneficiaries", "reseller", "rewards", "history"].includes(tabParam)) {
      setServiceType(tabParam as ServiceType);
    }
  }, [searchString]);

  const handleTabChange = (tab: ServiceType) => {
    setServiceType(tab);
    if (tab === "data") {
      setLocation("/vtu");
    } else {
      setLocation(`/vtu?tab=${tab}`);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">VTU Services</h1>
        <p className="text-muted-foreground">Purchase data bundles and airtime for any network</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 mb-8">
        <Card className="bg-gradient-to-br from-primary/20 to-primary/5">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="rounded-full bg-primary/10 p-3">
                  <Wallet className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Wallet Balance</p>
                  {walletLoading ? (
                    <Skeleton className="h-8 w-24" />
                  ) : (
                    <h2 className="text-2xl font-bold text-primary" data-testid="text-wallet-balance">
                      ₦{walletBalance.toLocaleString()}
                    </h2>
                  )}
                </div>
              </div>
              <Link href="/wallet">
                <Button variant="outline" data-testid="link-fund-wallet">
                  <Plus className="h-4 w-4 mr-2" />
                  Fund Wallet
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <div 
          onClick={() => handleTabChange("rewards")} 
          className="block cursor-pointer"
        >
          <Card className="h-full bg-gradient-to-br from-amber-500/20 to-yellow-500/10 border-amber-200/50 dark:border-amber-800/50 hover-elevate cursor-pointer transition-all" data-testid="card-rewards-link">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="rounded-full bg-amber-500/20 p-3">
                    <Star className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Reward Points</p>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold text-amber-700 dark:text-amber-400" data-testid="text-rewards-preview">
                        Earn 10 pts/₦1000
                      </h3>
                    </div>
                  </div>
                </div>
                <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                  View
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Tabs value={serviceType} onValueChange={(v) => handleTabChange(v as ServiceType)} className="mb-8">
        <div className="mb-2">
          <p className="text-xs text-muted-foreground mb-2">Services</p>
          <ScrollArea className="w-full">
            <TabsList className="inline-flex w-auto min-w-full gap-1 p-1">
              <TabsTrigger value="data" data-testid="tab-service-data" className="flex items-center gap-2 px-4">
                <Signal className="h-4 w-4" />
                <span>Data</span>
              </TabsTrigger>
              <TabsTrigger value="airtime" data-testid="tab-service-airtime" className="flex items-center gap-2 px-4">
                <Phone className="h-4 w-4" />
                <span>Airtime</span>
              </TabsTrigger>
              <TabsTrigger value="bills" data-testid="tab-service-bills" className="flex items-center gap-2 px-4">
                <Receipt className="h-4 w-4" />
                <span>Bills</span>
              </TabsTrigger>
              <TabsTrigger value="schedule" data-testid="tab-service-schedule" className="flex items-center gap-2 px-4">
                <Calendar className="h-4 w-4" />
                <span>Schedule</span>
              </TabsTrigger>
              <TabsTrigger value="gift" data-testid="tab-service-gift" className="flex items-center gap-2 px-4">
                <Gift className="h-4 w-4" />
                <span>Gift</span>
              </TabsTrigger>
              <TabsTrigger value="bulk" data-testid="tab-service-bulk" className="flex items-center gap-2 px-4">
                <Users className="h-4 w-4" />
                <span>Bulk</span>
              </TabsTrigger>
              <TabsTrigger value="beneficiaries" data-testid="tab-service-beneficiaries" className="flex items-center gap-2 px-4">
                <UserPlus className="h-4 w-4" />
                <span>Contacts</span>
              </TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>

        <div className="mb-6">
          <p className="text-xs text-muted-foreground mb-2">Business & Activity</p>
          <ScrollArea className="w-full">
            <TabsList className="inline-flex w-auto min-w-full gap-1 p-1">
              <TabsTrigger value="reseller" data-testid="tab-service-reseller" className="flex items-center gap-2 px-4">
                <Store className="h-4 w-4" />
                <span>Reseller</span>
              </TabsTrigger>
              <TabsTrigger value="rewards" data-testid="tab-service-rewards" className="flex items-center gap-2 px-4">
                <Award className="h-4 w-4" />
                <span>Rewards</span>
              </TabsTrigger>
              <TabsTrigger value="history" data-testid="tab-service-history" className="flex items-center gap-2 px-4">
                <History className="h-4 w-4" />
                <span>History</span>
              </TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>

        <TabsContent value="data">
          <DataPurchaseSection walletBalance={walletBalance} />
        </TabsContent>

        <TabsContent value="airtime">
          <AirtimePurchaseSection walletBalance={walletBalance} />
        </TabsContent>

        <TabsContent value="bills">
          <BillsSection />
        </TabsContent>

        <TabsContent value="schedule">
          <ScheduleList />
        </TabsContent>

        <TabsContent value="gift">
          <GiftDataList />
        </TabsContent>

        <TabsContent value="bulk">
          <BulkPurchaseForm walletBalance={walletBalance} />
        </TabsContent>

        <TabsContent value="beneficiaries">
          <BeneficiaryList />
        </TabsContent>

        <TabsContent value="reseller">
          {resellerLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-48" />
              <Skeleton className="h-32" />
            </div>
          ) : resellerSite ? (
            <ResellerDashboard site={resellerSite} />
          ) : (
            <TierSelectionView wallet={wallet} />
          )}
        </TabsContent>

        <TabsContent value="rewards">
          <RewardsCenter />
        </TabsContent>

        <TabsContent value="history">
          <TransactionHistory />
        </TabsContent>
      </Tabs>
    </div>
  );
}
