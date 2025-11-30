import { Separator } from "@/components/ui/separator";
import { TabsContent } from "@/components/ui/tabs";
import { Bell, Mail, MessageSquare, ShoppingBag, Megaphone } from "lucide-react";
import { SettingsSection, SettingsItem } from "../components";
import type { UserSettings } from "../types";

interface NotificationsTabProps {
  settings: UserSettings | undefined;
  onSettingToggle: (key: keyof UserSettings, value: boolean) => void;
  isUpdating: boolean;
}

export function NotificationsTab({ settings, onSettingToggle, isUpdating }: NotificationsTabProps) {
  return (
    <TabsContent value="notifications" className="space-y-6">
      <SettingsSection
        icon={Bell}
        title="Notification Preferences"
        description="Choose how you want to be notified"
      >
        <SettingsItem
          id="push-notifications"
          icon={Bell}
          label="Push Notifications"
          description="Receive push notifications on your device"
          checked={settings?.pushNotifications ?? true}
          onCheckedChange={(checked) => onSettingToggle("pushNotifications", checked)}
          disabled={isUpdating}
          testId="switch-push-notifications"
        />

        <Separator />

        <SettingsItem
          id="email-notifications"
          icon={Mail}
          label="Email Notifications"
          description="Receive important updates via email"
          checked={settings?.emailNotifications ?? true}
          onCheckedChange={(checked) => onSettingToggle("emailNotifications", checked)}
          disabled={isUpdating}
          testId="switch-email-notifications"
        />

        <Separator />

        <SettingsItem
          id="message-notifications"
          icon={MessageSquare}
          label="Message Notifications"
          description="Get notified about new messages"
          checked={settings?.messageNotifications ?? true}
          onCheckedChange={(checked) => onSettingToggle("messageNotifications", checked)}
          disabled={isUpdating}
          testId="switch-message-notifications"
        />

        <Separator />

        <SettingsItem
          id="order-notifications"
          icon={ShoppingBag}
          label="Order Notifications"
          description="Updates about your orders and sales"
          checked={settings?.orderNotifications ?? true}
          onCheckedChange={(checked) => onSettingToggle("orderNotifications", checked)}
          disabled={isUpdating}
          testId="switch-order-notifications"
        />

        <Separator />

        <SettingsItem
          id="promotional-notifications"
          icon={Megaphone}
          label="Promotional Notifications"
          description="Deals, offers, and promotional content"
          checked={settings?.promotionalNotifications ?? false}
          onCheckedChange={(checked) => onSettingToggle("promotionalNotifications", checked)}
          disabled={isUpdating}
          testId="switch-promotional-notifications"
        />
      </SettingsSection>

      <SettingsSection
        icon={MessageSquare}
        title="Chat Settings"
        description="Control your chat privacy and status"
      >
        <SettingsItem
          id="typing-status"
          label="Show Typing Status"
          description="Let others see when you're typing"
          checked={settings?.showTypingStatus ?? true}
          onCheckedChange={(checked) => onSettingToggle("showTypingStatus", checked)}
          disabled={isUpdating}
          testId="switch-typing-status"
        />

        <Separator />

        <SettingsItem
          id="read-receipts"
          label="Show Read Receipts"
          description="Let others see when you've read their messages"
          checked={settings?.showReadReceipts ?? true}
          onCheckedChange={(checked) => onSettingToggle("showReadReceipts", checked)}
          disabled={isUpdating}
          testId="switch-read-receipts"
        />

        <Separator />

        <SettingsItem
          id="online-status"
          label="Show Online Status"
          description="Let others see when you're online"
          checked={settings?.showOnlineStatus ?? true}
          onCheckedChange={(checked) => onSettingToggle("showOnlineStatus", checked)}
          disabled={isUpdating}
          testId="switch-online-status"
        />
      </SettingsSection>
    </TabsContent>
  );
}
