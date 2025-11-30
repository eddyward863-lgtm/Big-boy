import { Users, ShoppingBag, TrendingUp, AlertCircle } from "lucide-react";
import { StatCard } from "./StatCard";

interface DashboardStatsProps {
  totalUsers: number;
  verifiedUsers: number;
  totalProducts: number;
  flaggedProducts: number;
}

export function DashboardStats({
  totalUsers,
  verifiedUsers,
  totalProducts,
  flaggedProducts,
}: DashboardStatsProps) {
  return (
    <div className="grid gap-6 md:grid-cols-4 mb-8">
      <StatCard
        title="Total Users"
        value={totalUsers}
        icon={Users}
        subtitle={`${verifiedUsers} verified`}
        testId="text-total-users"
      />
      <StatCard
        title="Total Products"
        value={totalProducts}
        icon={ShoppingBag}
        subtitle="Active listings"
        testId="text-total-products"
      />
      <StatCard
        title="Flagged Items"
        value={flaggedProducts}
        icon={AlertCircle}
        subtitle="Needs review"
        valueClassName="text-destructive"
        testId="text-flagged-products"
      />
      <StatCard
        title="Revenue"
        value="₦0"
        icon={TrendingUp}
        subtitle="This month"
      />
    </div>
  );
}
