import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { VolumeX, Loader2 } from "lucide-react";
import type { MutedUser } from "../types";

interface MutedUsersListProps {
  mutedUsers: MutedUser[] | undefined;
  isLoading: boolean;
  onUnmute: (userId: string) => void;
  isUnmuting: boolean;
}

export function MutedUsersList({
  mutedUsers,
  isLoading,
  onUnmute,
  isUnmuting,
}: MutedUsersListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <VolumeX className="h-5 w-5" />
          Muted Accounts
        </CardTitle>
        <CardDescription>Users you have muted</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3" data-testid="skeleton-muted-users">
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
        ) : mutedUsers && mutedUsers.length > 0 ? (
          <div className="space-y-3" data-testid="list-muted-users">
            {mutedUsers.map((mutedUser) => (
              <div
                key={mutedUser.id}
                className="flex items-center justify-between gap-4"
                data-testid={`muted-user-${mutedUser.id}`}
              >
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={mutedUser.profileImageUrl || undefined} />
                    <AvatarFallback>
                      {mutedUser.firstName?.[0] || ""}
                      {mutedUser.lastName?.[0] || ""}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium" data-testid={`text-muted-user-name-${mutedUser.id}`}>
                    {mutedUser.firstName} {mutedUser.lastName}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onUnmute(mutedUser.id)}
                  disabled={isUnmuting}
                  data-testid={`button-unmute-${mutedUser.id}`}
                >
                  {isUnmuting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Unmute"
                  )}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center" data-testid="empty-muted-users">
            <VolumeX className="h-12 w-12 text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No muted users</p>
            <p className="text-sm text-muted-foreground">
              Users you mute will appear here
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
