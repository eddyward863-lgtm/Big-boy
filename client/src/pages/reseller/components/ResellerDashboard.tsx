import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Store, TrendingUp, Users, History, Settings, Key, Wallet } from "lucide-react";
import { useResellerStats } from "../hooks";
import { OverviewTab } from "./OverviewTab";
import { TransactionsTable } from "./TransactionsTable";
import { CustomersList } from "./CustomersList";
import { WithdrawalsTab } from "./WithdrawalsTab";
import { ApiAccessTab } from "./ApiAccessTab";
import { SettingsTab } from "./SettingsTab";
import type { ResellerSite } from "../types";

interface ResellerDashboardProps {
  site: ResellerSite;
  isAdmin?: boolean;
}

export function ResellerDashboard({ site, isAdmin = false }: ResellerDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const { 
    stats, 
    statsLoading, 
    transactions, 
    transactionsLoading, 
    customers, 
    customersLoading 
  } = useResellerStats();

  return (
    <div className="container max-w-6xl mx-auto py-6 px-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Store className="h-6 w-6" />
          {site.siteName}
        </h1>
        <p className="text-muted-foreground">
          Manage your reseller site and track performance
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="flex flex-wrap gap-1">
          <TabsTrigger value="overview" className="flex items-center gap-2" data-testid="tab-overview">
            <TrendingUp className="h-4 w-4" />
            <span className="hidden sm:inline">Overview</span>
          </TabsTrigger>
          <TabsTrigger value="transactions" className="flex items-center gap-2" data-testid="tab-transactions">
            <History className="h-4 w-4" />
            <span className="hidden sm:inline">Transactions</span>
          </TabsTrigger>
          <TabsTrigger value="customers" className="flex items-center gap-2" data-testid="tab-customers">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Customers</span>
          </TabsTrigger>
          <TabsTrigger value="withdrawals" className="flex items-center gap-2" data-testid="tab-withdrawals">
            <Wallet className="h-4 w-4" />
            <span className="hidden sm:inline">Withdrawals</span>
          </TabsTrigger>
          {site.tier === "enterprise" && (
            <TabsTrigger value="api" className="flex items-center gap-2" data-testid="tab-api">
              <Key className="h-4 w-4" />
              <span className="hidden sm:inline">API</span>
            </TabsTrigger>
          )}
          <TabsTrigger value="settings" className="flex items-center gap-2" data-testid="tab-settings">
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Settings</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <OverviewTab 
            site={site} 
            stats={stats} 
            statsLoading={statsLoading} 
          />
        </TabsContent>

        <TabsContent value="transactions">
          <TransactionsTable 
            transactions={transactions} 
            isLoading={transactionsLoading} 
          />
        </TabsContent>

        <TabsContent value="customers">
          <CustomersList 
            customers={customers} 
            isLoading={customersLoading} 
          />
        </TabsContent>

        <TabsContent value="withdrawals">
          <WithdrawalsTab />
        </TabsContent>

        {site.tier === "enterprise" && (
          <TabsContent value="api">
            <ApiAccessTab site={site} isAdmin={isAdmin} />
          </TabsContent>
        )}

        <TabsContent value="settings">
          <SettingsTab site={site} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
