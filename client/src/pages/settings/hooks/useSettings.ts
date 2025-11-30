import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { UserSettings, PinStatus, BlockedUser, MutedUser } from "../types";

export function useSettings(userId?: string) {
  const { toast } = useToast();

  const settingsQuery = useQuery<UserSettings>({
    queryKey: ["/api/settings"],
    enabled: !!userId,
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: Partial<UserSettings>) => {
      const response = await apiRequest("PATCH", "/api/settings", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Settings Updated",
        description: "Your settings have been saved.",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in again.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSettingToggle = (key: keyof UserSettings, value: boolean) => {
    updateSettingsMutation.mutate({ [key]: value } as Partial<UserSettings>);
  };

  return {
    settings: settingsQuery.data,
    isLoading: settingsQuery.isLoading,
    updateSettings: updateSettingsMutation.mutate,
    isUpdating: updateSettingsMutation.isPending,
    handleSettingToggle,
  };
}

export function useAccountDeletion() {
  const { toast } = useToast();

  const requestDeletionMutation = useMutation({
    mutationFn: async (usernameConfirmation: string) => {
      const response = await apiRequest("POST", "/api/settings/delete-account", { usernameConfirmation });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Deletion Requested",
        description: "Your account will be deleted in 30 days. You can cancel anytime.",
        variant: "destructive",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in again.",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to request account deletion.",
        variant: "destructive",
      });
    },
  });

  const cancelDeletionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/settings/cancel-deletion", {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Deletion Cancelled",
        description: "Your account will not be deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to cancel account deletion.",
        variant: "destructive",
      });
    },
  });

  return {
    requestDeletion: requestDeletionMutation.mutate,
    isRequestingDeletion: requestDeletionMutation.isPending,
    cancelDeletion: cancelDeletionMutation.mutate,
    isCancellingDeletion: cancelDeletionMutation.isPending,
  };
}

export function useBlockedUsers(userId?: string) {
  const { toast } = useToast();

  const blockedUsersQuery = useQuery<BlockedUser[]>({
    queryKey: ["/api/blocked-users"],
    enabled: !!userId,
  });

  const unblockMutation = useMutation({
    mutationFn: async (targetUserId: string) => {
      await apiRequest("DELETE", `/api/users/${targetUserId}/block`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blocked-users"] });
      toast({
        title: "User Unblocked",
        description: "You have unblocked this user.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to unblock user.",
        variant: "destructive",
      });
    },
  });

  return {
    blockedUsers: blockedUsersQuery.data,
    isLoading: blockedUsersQuery.isLoading,
    unblockUser: unblockMutation.mutate,
    isUnblocking: unblockMutation.isPending,
  };
}

export function useMutedUsers(userId?: string) {
  const { toast } = useToast();

  const mutedUsersQuery = useQuery<MutedUser[]>({
    queryKey: ["/api/users/muted"],
    enabled: !!userId,
  });

  const unmuteMutation = useMutation({
    mutationFn: async (targetUserId: string) => {
      await apiRequest("DELETE", `/api/users/${targetUserId}/mute`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users/muted"] });
      toast({
        title: "User Unmuted",
        description: "You have unmuted this user.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to unmute user.",
        variant: "destructive",
      });
    },
  });

  return {
    mutedUsers: mutedUsersQuery.data,
    isLoading: mutedUsersQuery.isLoading,
    unmuteUser: unmuteMutation.mutate,
    isUnmuting: unmuteMutation.isPending,
  };
}

export function usePinStatus() {
  const pinStatusQuery = useQuery<PinStatus>({
    queryKey: ["/api/auth/pin/status"],
  });

  return {
    pinStatus: pinStatusQuery.data,
    isLoading: pinStatusQuery.isLoading,
    refetch: pinStatusQuery.refetch,
  };
}

export function useLocationUpdate() {
  const { toast } = useToast();

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: { latitude: string; longitude: string }) => {
      const response = await apiRequest("PATCH", "/api/settings", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in again.",
          variant: "destructive",
        });
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update location. Please try again.",
        variant: "destructive",
      });
    },
  });

  return {
    updateLocation: updateSettingsMutation.mutate,
    isUpdating: updateSettingsMutation.isPending,
  };
}
