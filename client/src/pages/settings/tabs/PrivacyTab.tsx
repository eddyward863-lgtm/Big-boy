import { TabsContent } from "@/components/ui/tabs";
import { BlockedUsersList, MutedUsersList, TransactionPinSection } from "../components";
import { useBlockedUsers, useMutedUsers } from "../hooks";

interface PrivacyTabProps {
  userId?: string;
}

export function PrivacyTab({ userId }: PrivacyTabProps) {
  const { blockedUsers, isLoading: blockedUsersLoading, unblockUser, isUnblocking } = useBlockedUsers(userId);
  const { mutedUsers, isLoading: mutedUsersLoading, unmuteUser, isUnmuting } = useMutedUsers(userId);

  return (
    <TabsContent value="privacy" className="space-y-6">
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
