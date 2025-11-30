import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Database, Activity, HardDrive } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useTableMetrics, useActivityMetrics, usePerformanceMetrics } from "../hooks";

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

function formatBytes(bytes: number | null | undefined) {
  if (bytes === null || bytes === undefined || isNaN(bytes)) return '0 Bytes';
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  if (isNaN(i) || i < 0) return '0 Bytes';
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[Math.min(i, sizes.length - 1)];
}

export function MetricsTab() {
  const { data: tableMetrics, isLoading: tablesLoading } = useTableMetrics();
  const { data: activityMetrics, isLoading: activityLoading } = useActivityMetrics();
  const { data: performanceMetrics, isLoading: performanceLoading } = usePerformanceMetrics();

  const tableChartData = tableMetrics?.tables.slice(0, 10).map((t: any) => ({
    name: t.table_name.split('.')[1] || t.table_name,
    size: Math.round(t.total_size_bytes / 1024 / 1024 * 100) / 100,
    rows: t.row_estimate,
  })) || [];

  const connectionData = activityMetrics?.connectionsByState.map((c: any) => ({
    name: c.state || 'unknown',
    value: c.count,
  })) || [];

  if (tablesLoading || activityLoading || performanceLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Database Size</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-db-size">
              {formatBytes(tableMetrics?.totalDatabaseSize || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              {tableMetrics?.tables.length || 0} tables
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Connections</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-connections">
              {activityMetrics?.totalConnections || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Max age: {Math.round(activityMetrics?.maxConnectionAge || 0)}s
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Query Stats</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-queries">
              {performanceMetrics?.queryStats?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {performanceMetrics?.extensionAvailable ? 'Extension enabled' : 'Enable pg_stat_statements'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Table Storage (Top 10)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={tableChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis label={{ value: 'Size (MB)', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="size" fill="#3b82f6" name="Size (MB)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Connection States</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={connectionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {connectionData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Performance Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Deadlocks</span>
                <span className="font-medium" data-testid="text-deadlocks">
                  {performanceMetrics?.databaseStats?.deadlocks || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Temp Files</span>
                <span className="font-medium" data-testid="text-temp-files">
                  {performanceMetrics?.databaseStats?.temp_files || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Temp Data</span>
                <span className="font-medium">
                  {formatBytes(performanceMetrics?.databaseStats?.temp_bytes || 0)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Table Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Table Name</TableHead>
                  <TableHead className="text-right">Rows</TableHead>
                  <TableHead className="text-right">Table Size</TableHead>
                  <TableHead className="text-right">Index Size</TableHead>
                  <TableHead className="text-right">Total Size</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tableMetrics?.tables.map((table: any) => (
                  <TableRow key={table.table_name}>
                    <TableCell className="font-medium">
                      {table.table_name.split('.')[1] || table.table_name}
                    </TableCell>
                    <TableCell className="text-right">
                      {(table.row_estimate ?? 0).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatBytes(table.table_size_bytes)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatBytes(table.indexes_size_bytes)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatBytes(table.total_size_bytes)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
