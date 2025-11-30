import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Clock, CheckCircle, ShoppingCart } from "lucide-react";
import { ReferralItem } from "./ReferralItem";
import { EmptyState } from "./EmptyState";
import type { ReferralWithUser } from "../types";

interface ReferralsListProps {
  referrals: ReferralWithUser[] | undefined;
  pendingReferrals: ReferralWithUser[];
  completedReferrals: ReferralWithUser[];
  referralsWithPurchases: ReferralWithUser[];
}

export function ReferralsList({
  referrals,
  pendingReferrals,
  completedReferrals,
  referralsWithPurchases,
}: ReferralsListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Referral History
        </CardTitle>
        <CardDescription>Track all your referred users and their status</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all" data-testid="tab-all">
              All ({referrals?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="pending" data-testid="tab-pending">
              Pending ({pendingReferrals.length})
            </TabsTrigger>
            <TabsTrigger value="completed" data-testid="tab-completed">
              Completed ({completedReferrals.length})
            </TabsTrigger>
            <TabsTrigger value="purchased" data-testid="tab-purchased">
              Purchased ({referralsWithPurchases.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-4">
            {referrals && referrals.length > 0 ? (
              <div className="space-y-3">
                {referrals.map((ref) => (
                  <ReferralItem key={ref.id} referral={ref} />
                ))}
              </div>
            ) : (
              <EmptyState 
                icon={Users} 
                title="No referrals yet" 
                description="Share your referral link to start earning rewards"
              />
            )}
          </TabsContent>

          <TabsContent value="pending" className="mt-4">
            {pendingReferrals.length > 0 ? (
              <div className="space-y-3">
                {pendingReferrals.map((ref) => (
                  <ReferralItem key={ref.id} referral={ref} />
                ))}
              </div>
            ) : (
              <EmptyState 
                icon={Clock} 
                title="No pending referrals" 
                description="Pending referrals will appear here"
              />
            )}
          </TabsContent>

          <TabsContent value="completed" className="mt-4">
            {completedReferrals.length > 0 ? (
              <div className="space-y-3">
                {completedReferrals.map((ref) => (
                  <ReferralItem key={ref.id} referral={ref} />
                ))}
              </div>
            ) : (
              <EmptyState 
                icon={CheckCircle} 
                title="No completed referrals" 
                description="Completed referrals with paid bonuses will appear here"
              />
            )}
          </TabsContent>

          <TabsContent value="purchased" className="mt-4">
            {referralsWithPurchases.length > 0 ? (
              <div className="space-y-3">
                {referralsWithPurchases.map((ref) => (
                  <ReferralItem key={ref.id} referral={ref} />
                ))}
              </div>
            ) : (
              <EmptyState 
                icon={ShoppingCart} 
                title="No purchases yet" 
                description="Referrals who made purchases will appear here"
              />
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
