import { Settings } from "lucide-react";

export function SettingsHeader() {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-1">
        <Settings className="h-6 w-6" />
        <h1 className="text-2xl font-bold" data-testid="text-settings-title">Settings</h1>
      </div>
      <p className="text-muted-foreground">Manage your account settings and preferences</p>
    </div>
  );
}
