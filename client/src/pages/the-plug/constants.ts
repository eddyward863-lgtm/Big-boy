export const MAX_CHAR_COUNT = 500;
export const MAX_IMAGES = 4;
export const MAX_POLL_OPTIONS = 4;
export const MIN_POLL_OPTIONS = 2;
export const DRAFTS_STORAGE_KEY = "plug_drafts";

export const FEED_TABS = [
  { value: "for_you", label: "For You", icon: "Compass" },
  { value: "following", label: "Following", icon: "Users" },
  { value: "bookmarks", label: "Saved", icon: "BookmarkCheck" },
] as const;

export const REACTION_TYPES = [
  { type: "like", icon: "Heart", label: "Like", color: "text-red-500" },
  { type: "love", icon: "HeartHandshake", label: "Love", color: "text-pink-500" },
  { type: "laugh", icon: "Laugh", label: "Haha", color: "text-amber-500" },
  { type: "sad", icon: "Frown", label: "Sad", color: "text-blue-500" },
  { type: "angry", icon: "Angry", label: "Angry", color: "text-orange-600" },
] as const;

export type ReactionType = typeof REACTION_TYPES[number]["type"];
