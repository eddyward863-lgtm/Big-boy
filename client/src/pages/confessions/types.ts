import type { Confession, ConfessionComment } from "@shared/schema";

export type ConfessionWithMeta = Confession & {
  author?: { id: string; firstName: string | null; lastName: string | null; profileImageUrl: string | null } | null;
  comments?: CommentWithAuthor[];
  userVote?: "like" | "dislike" | null;
  isOwner?: boolean;
  confessionNumber?: number;
  meTooCount?: number;
  userMeToo?: boolean;
  reactions?: ReactionCounts;
  userReactions?: ReactionType[];
  likesCount?: number;
  dislikesCount?: number;
};

export type CommentWithAuthor = ConfessionComment & {
  author?: { id: string; firstName: string | null; lastName: string | null; profileImageUrl: string | null } | null;
};

export type CategoryValue = 
  | "all" 
  | "campus_life" 
  | "relationships" 
  | "academic" 
  | "funny" 
  | "serious" 
  | "venting" 
  | "questions";

export type MoodValue = "happy" | "sad" | "angry" | "confused" | "excited" | "anxious" | "grateful";

export type ReactionType = "heart" | "fire" | "laugh" | "cry" | "mindblown" | "clap";

export type SortType = "hot" | "new";

export interface ReactionCounts {
  heart: number;
  fire: number;
  laugh: number;
  cry: number;
  mindblown: number;
  clap: number;
}

export interface CategoryItem {
  value: CategoryValue;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
}

export interface MoodItem {
  value: MoodValue;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface ReactionItem {
  value: ReactionType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface ReportReason {
  value: string;
  label: string;
}

export interface BookmarkedConfession {
  id: string;
  savedAt: number;
}
