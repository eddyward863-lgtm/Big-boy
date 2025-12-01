import { 
  Heart,
  Sparkles,
  GraduationCap,
  Theater,
  MessageCircle,
  MessageSquare,
  Smile,
  Lock,
  Building,
  Users,
  Book,
  Laugh,
  AlertCircle,
  Wind,
  HelpCircle,
  Frown,
  Zap,
  CircleHelp,
  Meh,
  ThumbsUp,
  Flame,
  SmilePlus,
  Droplet,
  Brain,
  HandHeart,
  HeartHandshake,
  HandMetal,
} from "lucide-react";
import type { CategoryItem, MoodItem, ReactionItem, ReportReason } from "./types";

export const CATEGORIES: CategoryItem[] = [
  { value: "all", label: "All", icon: Sparkles, gradient: "from-purple-500 to-pink-500" },
  { value: "campus_life", label: "Campus Life", icon: Building, gradient: "from-blue-500 to-cyan-500" },
  { value: "relationships", label: "Relationships", icon: Heart, gradient: "from-pink-500 to-rose-500" },
  { value: "academic", label: "Academic", icon: GraduationCap, gradient: "from-green-500 to-emerald-500" },
  { value: "funny", label: "Funny", icon: Laugh, gradient: "from-yellow-500 to-orange-500" },
  { value: "serious", label: "Serious", icon: AlertCircle, gradient: "from-gray-500 to-slate-600" },
  { value: "venting", label: "Venting", icon: Wind, gradient: "from-red-500 to-orange-500" },
  { value: "questions", label: "Questions", icon: HelpCircle, gradient: "from-indigo-500 to-purple-500" },
];

export const MOODS: MoodItem[] = [
  { value: "happy", label: "Happy", icon: Smile },
  { value: "sad", label: "Sad", icon: Frown },
  { value: "angry", label: "Angry", icon: Flame },
  { value: "confused", label: "Confused", icon: CircleHelp },
  { value: "excited", label: "Excited", icon: Zap },
  { value: "anxious", label: "Anxious", icon: Meh },
  { value: "grateful", label: "Grateful", icon: HeartHandshake },
];

export const REACTIONS: ReactionItem[] = [
  { value: "heart", label: "Heart", icon: Heart },
  { value: "fire", label: "Fire", icon: Flame },
  { value: "laugh", label: "Laugh", icon: Laugh },
  { value: "cry", label: "Cry", icon: Droplet },
  { value: "mindblown", label: "Mind Blown", icon: Brain },
  { value: "clap", label: "Clap", icon: HandMetal },
];

export const CATEGORY_COLORS: Record<string, string> = {
  campus_life: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
  relationships: "bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/30",
  academic: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30",
  funny: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/30",
  serious: "bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/30",
  venting: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30",
  questions: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
  general: "bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/30",
  love: "bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/30",
  academics: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
  drama: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30",
  advice: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30",
  secrets: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30",
};

export const CATEGORY_GRADIENTS: Record<string, string> = {
  campus_life: "from-blue-500/20 via-cyan-500/10 to-transparent",
  relationships: "from-pink-500/20 via-rose-500/10 to-transparent",
  academic: "from-green-500/20 via-emerald-500/10 to-transparent",
  funny: "from-yellow-500/20 via-orange-500/10 to-transparent",
  serious: "from-gray-500/20 via-slate-500/10 to-transparent",
  venting: "from-red-500/20 via-orange-500/10 to-transparent",
  questions: "from-indigo-500/20 via-purple-500/10 to-transparent",
  general: "from-gray-500/20 via-slate-500/10 to-transparent",
  love: "from-pink-500/20 via-rose-500/10 to-transparent",
  academics: "from-green-500/20 via-emerald-500/10 to-transparent",
  drama: "from-orange-500/20 via-red-500/10 to-transparent",
  advice: "from-green-500/20 via-teal-500/10 to-transparent",
  secrets: "from-purple-500/20 via-violet-500/10 to-transparent",
};

export const MOOD_COLORS: Record<string, string> = {
  happy: "text-yellow-500",
  sad: "text-blue-500",
  angry: "text-red-500",
  confused: "text-purple-500",
  excited: "text-orange-500",
  anxious: "text-gray-500",
  grateful: "text-pink-500",
};

export const REACTION_COLORS: Record<string, string> = {
  heart: "text-red-500",
  fire: "text-orange-500",
  laugh: "text-yellow-500",
  cry: "text-blue-500",
  mindblown: "text-purple-500",
  clap: "text-green-500",
};

export const REPORT_REASONS: ReportReason[] = [
  { value: "spam", label: "Spam" },
  { value: "harassment", label: "Harassment" },
  { value: "inappropriate", label: "Inappropriate Content" },
  { value: "hate_speech", label: "Hate Speech" },
  { value: "self_harm", label: "Self Harm Content" },
  { value: "other", label: "Other" },
];

export const BOOKMARKS_STORAGE_KEY = "confession_bookmarks";
export const REACTIONS_STORAGE_KEY = "confession_reactions";
export const ME_TOO_STORAGE_KEY = "confession_me_too";

export const CARD_GRADIENTS = [
  "from-purple-900/30 via-zinc-900/50 to-zinc-900/50",
  "from-blue-900/30 via-zinc-900/50 to-zinc-900/50",
  "from-pink-900/30 via-zinc-900/50 to-zinc-900/50",
  "from-cyan-900/30 via-zinc-900/50 to-zinc-900/50",
  "from-emerald-900/30 via-zinc-900/50 to-zinc-900/50",
  "from-orange-900/30 via-zinc-900/50 to-zinc-900/50",
  "from-rose-900/30 via-zinc-900/50 to-zinc-900/50",
  "from-indigo-900/30 via-zinc-900/50 to-zinc-900/50",
  "from-teal-900/30 via-zinc-900/50 to-zinc-900/50",
  "from-violet-900/30 via-zinc-900/50 to-zinc-900/50",
];
