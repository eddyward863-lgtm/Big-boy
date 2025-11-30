import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Store, TrendingUp, Users, DollarSign, 
  ExternalLink, Copy, Phone, Mail, Globe 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { StatsCard } from "./StatsCard";
import type { ResellerSite, ResellerStats } from "../types";

interface OverviewTabProps {
  site: ResellerSite;
  stats: ResellerStats | undefined;
  statsLoading: boolean;
}

export function OverviewTab({ site, stats, statsLoading }: OverviewTabProps) {
  const { toast } = useToast();

  const siteUrl = `https://${site.subdomain}.eksuplug.com`;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: `${label} copied to clipboard` });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsLoading ? (
          Array(4).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))
        ) : (
          <>
            <StatsCard 
              title="Total Revenue" 
              value={`₦${parseFloat(stats?.totalRevenue || "0").toLocaleString()}`}
              icon={DollarSign}
            />
            <StatsCard 
              title="Total Profit" 
              value={`₦${parseFloat(stats?.totalProfit || "0").toLocaleString()}`}
              icon={TrendingUp}
            />
            <StatsCard 
              title="Total Transactions" 
              value={String(stats?.totalTransactions || 0)}
              icon={Store}
            />
            <StatsCard 
              title="Active Customers" 
              value={String(stats?.activeCustomers || 0)}
              icon={Users}
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Store className="h-5 w-5" />
              Site Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Site Name</p>
                <p className="font-medium">{site.siteName}</p>
              </div>
              <Badge>{site.tier}</Badge>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Site URL</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2 rounded bg-muted font-mono text-sm">
                  {siteUrl}
                </code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(siteUrl, "Site URL")}
                  data-testid="button-copy-site-url"
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.open(siteUrl, "_blank")}
                  data-testid="button-visit-site"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {site.siteDescription && (
              <div>
                <p className="text-sm text-muted-foreground">Description</p>
                <p className="text-sm">{site.siteDescription}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>How customers can reach you</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {site.contactEmail && (
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{site.contactEmail}</span>
              </div>
            )}
            {site.contactPhone && (
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{site.contactPhone}</span>
              </div>
            )}
            {site.whatsappNumber && (
              <div className="flex items-center gap-3">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <span>WhatsApp: {site.whatsappNumber}</span>
              </div>
            )}
            {!site.contactEmail && !site.contactPhone && !site.whatsappNumber && (
              <p className="text-muted-foreground text-sm">
                No contact information configured. Update in Settings.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
