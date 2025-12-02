import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Loader2, UserPlus, UserMinus, Lock } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { User } from "@shared/schema";
import { getUserInitials, getFullName, getUsername } from "../utils";
import type { PrivateListResponse } from "../types";

type DialogType = "followers" | "following";

interface FollowersDialogProps {
  userId: string;
  type: DialogType;
  isOpen: boolean;
  onClose: () => void;
}

interface UserWithFollowStatus extends User {
  isFollowing?: boolean;
}

type UsersOrPrivateResponse = UserWithFollowStatus[] | PrivateListResponse;

function isPrivateResponse(data: UsersOrPrivateResponse): data is PrivateListResponse {
  return data && typeof data === 'object' && 'isPrivate' in data && data.isPrivate === true;
}

function UserListItem({ 
  user, 
  currentUserId,
  onFollowToggle,
  isTogglingFollow,
}: { 
  user: UserWithFollowStatus; 
  currentUserId: string | undefined;
  onFollowToggle: (userId: string, isFollowing: boolean) => void;
  isTogglingFollow: boolean;
}) {
  const [, setLocation] = useLocation();
  const isOwnProfile = currentUserId === user.id;
  const fullName = getFullName(user, false);
  const username = getUsername(user);
  const initials = getUserInitials(user);

  const handleProfileClick = () => {
    setLocation(`/profile/${user.id}`);
  };

  return (
    <div 
      className="flex items-center justify-between gap-3 py-3 px-1"
      data-testid={`user-item-${user.id}`}
    >
      <div 
        className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer"
        onClick={handleProfileClick}
      >
        <Avatar className="h-10 w-10 flex-shrink-0">
          <AvatarImage src={user.profileImageUrl || undefined} alt={fullName} />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col min-w-0">
          <span className="font-medium text-sm truncate" data-testid={`text-name-${user.id}`}>
            {fullName}
          </span>
          <span className="text-xs text-muted-foreground truncate" data-testid={`text-username-${user.id}`}>
            @{username}
          </span>
        </div>
      </div>
      
      {!isOwnProfile && currentUserId && (
        <Button
          size="sm"
          variant={user.isFollowing ? "outline" : "default"}
          onClick={() => onFollowToggle(user.id, !!user.isFollowing)}
          disabled={isTogglingFollow}
          data-testid={`button-follow-${user.id}`}
        >
          {isTogglingFollow ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : user.isFollowing ? (
            <>
              <UserMinus className="h-3 w-3 mr-1" />
              Unfollow
            </>
          ) : (
            <>
              <UserPlus className="h-3 w-3 mr-1" />
              Follow
            </>
          )}
        </Button>
      )}
    </div>
  );
}

function UserListSkeleton() {
  return (
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center gap-3 py-3 px-1">
          <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
          <div className="flex flex-col gap-1.5 flex-1">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="h-8 w-20" />
        </div>
      ))}
    </div>
  );
}

export function FollowersDialog({ userId, type, isOpen, onClose }: FollowersDialogProps) {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const [togglingUserId, setTogglingUserId] = useState<string | null>(null);

  const { data: usersOrPrivate, isLoading, error } = useQuery<UsersOrPrivateResponse>({
    queryKey: ["/api/users", userId, type],
    enabled: isOpen && !!userId,
  });

  const { data: followingData } = useQuery<User[]>({
    queryKey: ["/api/users", currentUser?.id, "following"],
    enabled: isOpen && !!currentUser?.id,
  });

  const isPrivate = usersOrPrivate && isPrivateResponse(usersOrPrivate);
  const users = isPrivate ? [] : (usersOrPrivate as UserWithFollowStatus[] || []);
  const privateMessage = isPrivate ? (usersOrPrivate as PrivateListResponse).message : null;

  const followingIds = new Set(followingData?.map(u => u.id) || []);

  const usersWithFollowStatus: UserWithFollowStatus[] = users.map(user => ({
    ...user,
    isFollowing: followingIds.has(user.id),
  }));

  const followMutation = useMutation({
    mutationFn: async (targetUserId: string) => {
      return await apiRequest("POST", `/api/users/${targetUserId}/follow`, {});
    },
    onSuccess: (_, targetUserId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId, type] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", currentUser?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", targetUserId, "follow-stats"] });
      toast({
        title: "Followed",
        description: "You are now following this user",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to follow user",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setTogglingUserId(null);
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: async (targetUserId: string) => {
      return await apiRequest("DELETE", `/api/users/${targetUserId}/follow`, {});
    },
    onSuccess: (_, targetUserId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId, type] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", currentUser?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", targetUserId, "follow-stats"] });
      toast({
        title: "Unfollowed",
        description: "You have unfollowed this user",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to unfollow user",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setTogglingUserId(null);
    },
  });

  const handleFollowToggle = (targetUserId: string, isCurrentlyFollowing: boolean) => {
    setTogglingUserId(targetUserId);
    if (isCurrentlyFollowing) {
      unfollowMutation.mutate(targetUserId);
    } else {
      followMutation.mutate(targetUserId);
    }
  };

  const title = type === "followers" ? "Followers" : "Following";
  const emptyMessage = type === "followers" 
    ? "No followers yet" 
    : "Not following anyone yet";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle data-testid={`dialog-title-${type}`}>{title}</DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="h-[400px] pr-4">
          {isLoading ? (
            <UserListSkeleton />
          ) : error ? (
            <div className="flex items-center justify-center h-32 text-muted-foreground" data-testid="error-message">
              Failed to load {type}
            </div>
          ) : isPrivate ? (
            <div className="flex flex-col items-center justify-center h-32 text-muted-foreground gap-3" data-testid="private-list-message">
              <Lock className="h-8 w-8" />
              <p className="text-center">{privateMessage}</p>
            </div>
          ) : usersWithFollowStatus.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-muted-foreground" data-testid="empty-message">
              {emptyMessage}
            </div>
          ) : (
            <div className="divide-y">
              {usersWithFollowStatus.map((user) => (
                <UserListItem
                  key={user.id}
                  user={user}
                  currentUserId={currentUser?.id}
                  onFollowToggle={handleFollowToggle}
                  isTogglingFollow={togglingUserId === user.id}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
