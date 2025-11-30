export const SETTINGS_TABS = {
  GENERAL: "general",
  NOTIFICATIONS: "notifications",
  PRIVACY: "privacy",
  ACCOUNT: "account",
} as const;

export type SettingsTabValue = typeof SETTINGS_TABS[keyof typeof SETTINGS_TABS];

export const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
] as const;

export const DELETION_GRACE_PERIOD_DAYS = 30;

export const PIN_LOCK_DURATION_MINUTES = 30;
export const PIN_MAX_ATTEMPTS = 5;
