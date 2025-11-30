import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Ban, Loader2 } from "lucide-react";
import type { BlockedUser } from "../types";

interface BlockedUsersListProps {
  blockedUsers: BlockedUser[] | undefined;
  isLoading: boolean;
  onUnblock: (userId: string) => void;
  isUnblocking: boolean;
}

export function BlockedUsersList({
  blockedUsers,
  isLoading,
  onUnblock,
  isUnblocking,
}: BlockedUsersListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Ban className="h-5 w-5" />
          Blocked Accounts
        </CardTitle>
        <CardDescription>Users you have blocked</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3" data-testid="skeleton-blocked-users">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="h-9 w-20" />
              </div>
            ))}
          </div>
        ) : blockedUsers && blockedUsers.length > 0 ? (
          <div className="space-y-3" data-testid="list-blocked-users">
            {blockedUsers.map((blockedUser) => (
              <div
                key={blockedUser.id}
                className="flex items-center justify-between gap-4"
                data-testid={`blocked-user-${blockedUser.id}`}
              >
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={blockedUser.profileImageUrl || undefined} />
                    <AvatarFallback>
                      {blockedUser.firstName?.[0] || ""}
                      {blockedUser.lastName?.[0] || ""}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium" data-testid={`text-blocked-user-name-${blockedUser.id}`}>
                    {blockedUser.firstName} {blockedUser.lastName}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onUnblock(blockedUser.id)}
                  disabled={isUnblocking}
                  data-testid={`button-unblock-${blockedUser.id}`}
                >
                  {isUnblocking ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Unblock"
                  )}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center" data-testid="empty-blocked-users">
            <Ban className="h-12 w-12 text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No blocked users</p>
            <p className="text-sm text-muted-foreground">
              Users you block will appear here
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
