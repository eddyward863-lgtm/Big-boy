import type { Confession, ConfessionComment } from "@shared/schema";

export type ConfessionWithMeta = Confession & {
  author?: { id: string; firstName: string | null; lastName: string | null; profileImageUrl: string | null } | null;
  comments?: CommentWithAuthor[];
  userVote?: "like" | "dislike" | null;
  isOwner?: boolean;
};

export type CommentWithAuthor = ConfessionComment & {
  author?: { id: string; firstName: string | null; lastName: string | null; profileImageUrl: string | null } | null;
};

export type CategoryValue = "all" | "general" | "love" | "academics" | "drama" | "advice" | "funny" | "secrets";

export interface CategoryItem {
  value: CategoryValue;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface ReportReason {
  value: string;
  label: string;
}
