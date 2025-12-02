import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardStats } from "./components";
import { 
  UsersTab, 
  ProductsTab, 
  AnnouncementsTab, 
  KycTab, 
  SettingsTab, 
  MetricsTab,
  FlashSalesTab,
  ModerationTab,
  PromotionsTab,
  EntertainmentTab
} from "./tabs";
import { useUsers, useProducts, useAdminStats } from "./hooks";

export default function AdminPanel() {
  const { user, isLoading: authLoading, isAdmin } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      toast({
        title: "Access Denied",
        description: "You need to be an admin to access this page",
        variant: "destructive",
      });
      window.location.href = "/";
    }
  }, [authLoading, isAdmin, toast]);

  const { data: users } = useUsers();
  const { data: products } = useProducts();
  const stats = useAdminStats(users, products);

  if (authLoading || !user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Panel</h1>

      <DashboardStats
        totalUsers={stats.totalUsers}
        verifiedUsers={stats.verifiedUsers}
        totalProducts={stats.totalProducts}
        flaggedProducts={stats.flaggedProducts}
      />

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList className="flex-wrap">
          <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
          <TabsTrigger value="products" data-testid="tab-products">Products</TabsTrigger>
          <TabsTrigger value="moderation" data-testid="tab-moderation">Moderation</TabsTrigger>
          <TabsTrigger value="entertainment" data-testid="tab-entertainment">Entertainment</TabsTrigger>
          <TabsTrigger value="flash-sales" data-testid="tab-flash-sales">Flash Sales</TabsTrigger>
          <TabsTrigger value="promotions" data-testid="tab-promotions">Promotions</TabsTrigger>
          <TabsTrigger value="announcements" data-testid="tab-announcements">Campus Updates</TabsTrigger>
          <TabsTrigger value="kyc" data-testid="tab-kyc">KYC Review</TabsTrigger>
          <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
          <TabsTrigger value="metrics" data-testid="tab-metrics">Database Metrics</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <UsersTab currentUserId={user.id} />
        </TabsContent>

        <TabsContent value="products">
          <ProductsTab />
        </TabsContent>

        <TabsContent value="moderation">
          <ModerationTab />
        </TabsContent>

        <TabsContent value="entertainment">
          <EntertainmentTab />
        </TabsContent>

        <TabsContent value="flash-sales">
          <FlashSalesTab />
        </TabsContent>

        <TabsContent value="promotions">
          <PromotionsTab />
        </TabsContent>

        <TabsContent value="announcements">
          <AnnouncementsTab />
        </TabsContent>

        <TabsContent value="kyc">
          <KycTab />
        </TabsContent>

        <TabsContent value="settings">
          <SettingsTab />
        </TabsContent>

        <TabsContent value="metrics">
          <MetricsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
