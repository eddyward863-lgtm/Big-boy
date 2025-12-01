import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSupplyHistory } from "../hooks/useTokens";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";
import { TrendingUp } from "lucide-react";

interface SupplyChartProps {
  days?: number;
}

export function SupplyChart({ days = 7 }: SupplyChartProps) {
  const { data: snapshots, isLoading, error } = useSupplyHistory(days);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Supply History
          </CardTitle>
          <CardDescription>Token supply over the last {days} days</CardDescription>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Supply History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            Failed to load supply history
          </p>
        </CardContent>
      </Card>
    );
  }

  const chartData = (snapshots || []).map((snapshot) => ({
    date: format(new Date(snapshot.snapshotAt), "MMM dd"),
    time: format(new Date(snapshot.snapshotAt), "HH:mm"),
    totalSupply: snapshot.totalSupply,
    circulatingSupply: snapshot.circulatingSupply,
    stakedTokens: snapshot.stakedTokens,
    burnedTokens: snapshot.burnedTokens,
  }));

  if (chartData.length === 0) {
    return (
      <Card data-testid="supply-chart-empty">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Supply History
          </CardTitle>
          <CardDescription>Token supply over the last {days} days</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            No supply data available yet. Data will appear as the system records snapshots.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="supply-chart">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Supply History
        </CardTitle>
        <CardDescription>Token supply metrics over the last {days} days</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="date" 
              className="text-xs"
              tick={{ fill: 'currentColor' }}
            />
            <YAxis 
              className="text-xs"
              tick={{ fill: 'currentColor' }}
              tickFormatter={(value) => value.toLocaleString()}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
              }}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
              formatter={(value: number) => [value.toLocaleString(), '']}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="circulatingSupply"
              name="Circulating"
              stroke="hsl(142 76% 36%)"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="stakedTokens"
              name="Staked"
              stroke="hsl(262 83% 58%)"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="burnedTokens"
              name="Burned"
              stroke="hsl(25 95% 53%)"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
