import { Separator } from "@/components/ui/separator";
import { TabsContent } from "@/components/ui/tabs";
import { Eye, EyeOff, Users, Heart, UserX } from "lucide-react";
import { BlockedUsersList, MutedUsersList, TransactionPinSection, SettingsSection, SettingsItem } from "../components";
import { useBlockedUsers, useMutedUsers } from "../hooks";
import type { UserSettings } from "../types";

interface PrivacyTabProps {
  userId?: string;
  settings: UserSettings | undefined;
  onSettingToggle: (key: keyof UserSettings, value: boolean) => void;
  isUpdating: boolean;
}

export function PrivacyTab({ userId, settings, onSettingToggle, isUpdating }: PrivacyTabProps) {
  const { blockedUsers, isLoading: blockedUsersLoading, unblockUser, isUnblocking } = useBlockedUsers(userId);
  const { mutedUsers, isLoading: mutedUsersLoading, unmuteUser, isUnmuting } = useMutedUsers(userId);

  return (
    <TabsContent value="privacy" className="space-y-6">
      <SettingsSection
        icon={EyeOff}
        title="Profile Privacy"
        description="Control what others can see on your profile"
      >
        <SettingsItem
          id="hide-profile-views"
          icon={Eye}
          label="Hide Profile Views"
          description="Only you can see your profile view count"
          checked={settings?.hideProfileViews ?? false}
          onCheckedChange={(checked) => onSettingToggle("hideProfileViews", checked)}
          disabled={isUpdating}
          testId="switch-hide-profile-views"
        />

        <Separator />

        <SettingsItem
          id="hide-followers-count"
          icon={Users}
          label="Hide Followers/Following Count"
          description="Hide your followers and following count from others"
          checked={settings?.hideFollowersCount ?? false}
          onCheckedChange={(checked) => onSettingToggle("hideFollowersCount", checked)}
          disabled={isUpdating}
          testId="switch-hide-followers-count"
        />

        <Separator />

        <SettingsItem
          id="hide-likes-count"
          icon={Heart}
          label="Hide Likes Count"
          description="Hide the number of likes on your posts from others"
          checked={settings?.hideLikesCount ?? false}
          onCheckedChange={(checked) => onSettingToggle("hideLikesCount", checked)}
          disabled={isUpdating}
          testId="switch-hide-likes-count"
        />

        <Separator />

        <SettingsItem
          id="private-follow-list"
          icon={UserX}
          label="Private Followers/Following List"
          description="Make your followers and following list visible only to you"
          checked={settings?.privateFollowList ?? false}
          onCheckedChange={(checked) => onSettingToggle("privateFollowList", checked)}
          disabled={isUpdating}
          testId="switch-private-follow-list"
        />
      </SettingsSection>

      <BlockedUsersList
        blockedUsers={blockedUsers}
        isLoading={blockedUsersLoading}
        onUnblock={unblockUser}
        isUnblocking={isUnblocking}
      />

      <MutedUsersList
        mutedUsers={mutedUsers}
        isLoading={mutedUsersLoading}
        onUnmute={unmuteUser}
        isUnmuting={isUnmuting}
      />

      <TransactionPinSection />
    </TabsContent>
  );
}
