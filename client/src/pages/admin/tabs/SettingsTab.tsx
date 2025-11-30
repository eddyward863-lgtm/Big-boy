import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Megaphone, Settings, Sparkles } from "lucide-react";
import { usePlatformSettings, useUpdatePlatformSetting } from "../hooks";

export function SettingsTab() {
  const { data: platformSettings, isLoading } = usePlatformSettings();
  const updatePlatformSettingMutation = useUpdatePlatformSetting();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Platform Settings
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Megaphone className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium">Sponsored Ads System</h4>
                  <p className="text-sm text-muted-foreground">
                    Enable or disable sponsored advertisements in the marketplace
                  </p>
                </div>
              </div>
              <Switch
                checked={platformSettings?.find(s => s.key === "ads_enabled")?.value !== "false"}
                onCheckedChange={(checked) => {
                  updatePlatformSettingMutation.mutate({
                    key: "ads_enabled",
                    value: checked ? "true" : "false",
                  });
                }}
                disabled={updatePlatformSettingMutation.isPending}
                data-testid="switch-ads-enabled"
              />
            </div>

            <div className="p-4 bg-muted/50 rounded-lg">
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                About Sponsored Ads
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>Ads appear every 6th position in the marketplace grid</li>
                <li>Maximum 3 ads are shown at a time (randomized)</li>
                <li>Ads are clearly labeled with a "Sponsored" badge</li>
                <li>Impressions and clicks are tracked for analytics</li>
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
