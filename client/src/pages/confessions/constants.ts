import { 
  Heart,
  Sparkles,
  GraduationCap,
  Theater,
  MessageCircle,
  MessageSquare,
  Smile,
  Lock,
} from "lucide-react";
import type { CategoryItem, ReportReason } from "./types";

export const CATEGORIES: CategoryItem[] = [
  { value: "all", label: "All", icon: Sparkles },
  { value: "general", label: "General", icon: MessageSquare },
  { value: "love", label: "Love", icon: Heart },
  { value: "academics", label: "Academics", icon: GraduationCap },
  { value: "drama", label: "Drama", icon: Theater },
  { value: "advice", label: "Advice", icon: MessageCircle },
  { value: "funny", label: "Funny", icon: Smile },
  { value: "secrets", label: "Secrets", icon: Lock },
];

export const CATEGORY_COLORS: Record<string, string> = {
  general: "bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/30",
  love: "bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/30",
  academics: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
  drama: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30",
  advice: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30",
  funny: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/30",
  secrets: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30",
};

export const REPORT_REASONS: ReportReason[] = [
  { value: "spam", label: "Spam" },
  { value: "harassment", label: "Harassment" },
  { value: "inappropriate", label: "Inappropriate Content" },
  { value: "hate_speech", label: "Hate Speech" },
  { value: "self_harm", label: "Self Harm Content" },
  { value: "other", label: "Other" },
];
