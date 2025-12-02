import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Bell, Shield, User } from "lucide-react";
import { SettingsHeader, DeleteAccountDialog } from "./components";
import { GeneralTab, NotificationsTab, PrivacyTab, AccountTab } from "./tabs";
import { useSettings, useAccountDeletion } from "./hooks";
import { SETTINGS_TABS, type SettingsTabValue } from "./constants";

export default function SettingsPage() {
  const { user, isLoading: authLoading, isVerified } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<SettingsTabValue>(SETTINGS_TABS.GENERAL);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [usernameConfirmation, setUsernameConfirmation] = useState("");

  const { settings, isLoading: settingsLoading, isUpdating, handleSettingToggle } = useSettings(user?.id);
  const { requestDeletion, isRequestingDeletion, cancelDeletion, isCancellingDeletion } = useAccountDeletion();

  useEffect(() => {
    if (!authLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "Please log in to access settings.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [authLoading, user, toast]);

  const handleDeleteAccount = () => {
    if (!usernameConfirmation.trim()) {
      toast({
        title: "Confirmation Required",
        description: "Please enter your username to confirm deletion.",
        variant: "destructive",
      });
      return;
    }
    requestDeletion(usernameConfirmation, {
      onSuccess: () => {
        setDeleteDialogOpen(false);
        setUsernameConfirmation("");
      },
    });
  };

  const isLoading = authLoading || settingsLoading;

  if (isLoading || !user) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="mb-6">
          <Skeleton className="h-8 w-32 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  const username = user.email?.split("@")[0] || "user";

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl pb-24">
      <SettingsHeader />

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as SettingsTabValue)} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4" data-testid="tabs-settings">
          <TabsTrigger value={SETTINGS_TABS.GENERAL} data-testid="tab-general">
            <MapPin className="h-4 w-4 mr-2" />
            General
          </TabsTrigger>
          <TabsTrigger value={SETTINGS_TABS.NOTIFICATIONS} data-testid="tab-notifications">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value={SETTINGS_TABS.PRIVACY} data-testid="tab-privacy">
            <Shield className="h-4 w-4 mr-2" />
            Privacy
          </TabsTrigger>
          <TabsTrigger value={SETTINGS_TABS.ACCOUNT} data-testid="tab-account">
            <User className="h-4 w-4 mr-2" />
            Account
          </TabsTrigger>
        </TabsList>

        <GeneralTab
          settings={settings}
          onSettingToggle={handleSettingToggle}
          isUpdating={isUpdating}
        />

        <NotificationsTab
          settings={settings}
          onSettingToggle={handleSettingToggle}
          isUpdating={isUpdating}
        />

        <PrivacyTab
          userId={user.id}
          settings={settings}
          onSettingToggle={handleSettingToggle}
          isUpdating={isUpdating}
        />

        <AccountTab
          user={user}
          isVerified={isVerified}
          settings={settings}
          onDeleteClick={() => setDeleteDialogOpen(true)}
          onCancelDeletion={cancelDeletion}
          isCancellingDeletion={isCancellingDeletion}
        />
      </Tabs>

      <DeleteAccountDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        username={username}
        usernameConfirmation={usernameConfirmation}
        onUsernameConfirmationChange={setUsernameConfirmation}
        onConfirmDelete={handleDeleteAccount}
        isDeleting={isRequestingDeletion}
      />
    </div>
  );
}
