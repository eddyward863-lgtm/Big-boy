export interface PinStatus {
  pinSet: boolean;
  isLocked: boolean;
  lockRemainingMinutes: number;
  attemptsRemaining: number;
}

export interface BlockedUser {
  id: string;
  firstName: string;
  lastName: string;
  profileImageUrl?: string;
  email?: string;
}

export interface MutedUser {
  id: string;
  firstName: string;
  lastName: string;
  profileImageUrl?: string;
  email?: string;
}

export interface UserSettings {
  id: string;
  userId: string;
  locationVisible?: boolean | null;
  showDistanceFromCampus?: boolean | null;
  latitude?: string | null;
  longitude?: string | null;
  pushNotifications?: boolean | null;
  emailNotifications?: boolean | null;
  messageNotifications?: boolean | null;
  orderNotifications?: boolean | null;
  promotionalNotifications?: boolean | null;
  showTypingStatus?: boolean | null;
  showReadReceipts?: boolean | null;
  showOnlineStatus?: boolean | null;
  hideProfileViews?: boolean | null;
  hideFollowersCount?: boolean | null;
  hideLikesCount?: boolean | null;
  privateFollowList?: boolean | null;
  deletionRequestedAt?: string | null;
  deletionScheduledFor?: string | null;
  preferences?: unknown;
  updatedAt?: Date | null;
}

export interface SettingsTabProps {
  settings: UserSettings | undefined;
  onSettingToggle: (key: keyof UserSettings, value: boolean) => void;
  isUpdating: boolean;
}

export interface LocationSettingsState {
  isGettingLocation: boolean;
}

export interface DeleteAccountState {
  deleteDialogOpen: boolean;
  usernameConfirmation: string;
}
