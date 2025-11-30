import type { Community, CommunityPost, CommunityPostComment, CommunityMember } from "@shared/schema";
import { 
  Globe,
  Lock,
  Mail,
  BookOpen,
  Gamepad2,
  Music,
  Film,
  Code,
  Utensils,
  Briefcase,
  Shirt,
  Crown,
  Shield,
  CheckCircle,
} from "lucide-react";

export const COMMUNITY_CATEGORIES = [
  { value: "general", label: "General", icon: Globe },
  { value: "academics", label: "Academics", icon: BookOpen },
  { value: "gaming", label: "Gaming", icon: Gamepad2 },
  { value: "music", label: "Music", icon: Music },
  { value: "entertainment", label: "Entertainment", icon: Film },
  { value: "technology", label: "Technology", icon: Code },
  { value: "food", label: "Food & Cooking", icon: Utensils },
  { value: "career", label: "Career & Jobs", icon: Briefcase },
  { value: "fashion", label: "Fashion", icon: Shirt },
];

export const CATEGORY_COLORS: Record<string, string> = {
  general: "bg-gray-500/10 text-gray-600 dark:text-gray-400",
  academics: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  gaming: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  music: "bg-pink-500/10 text-pink-600 dark:text-pink-400",
  entertainment: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  technology: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  food: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  career: "bg-green-500/10 text-green-600 dark:text-green-400",
  fashion: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
};

export const TYPE_CONFIG = {
  public: { icon: Globe, label: "Public", desc: "Anyone can join" },
  private: { icon: Lock, label: "Private", desc: "Requires approval" },
  invite_only: { icon: Mail, label: "Invite Only", desc: "By invitation" },
};

export const ROLE_BADGES: Record<string, { color: string; icon: typeof Crown }> = {
  owner: { color: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400", icon: Crown },
  admin: { color: "bg-red-500/10 text-red-600 dark:text-red-400", icon: Shield },
  moderator: { color: "bg-blue-500/10 text-blue-600 dark:text-blue-400", icon: Shield },
  member: { color: "bg-green-500/10 text-green-600 dark:text-green-400", icon: CheckCircle },
};

export type CommunityWithOwner = Community & {
  type?: string | null;
  coverUrl?: string | null;
  category?: string | null;
  isActive?: boolean | null;
  owner?: { id: string; firstName: string | null; lastName: string | null; profileImageUrl: string | null } | null;
  membership?: CommunityMember | null;
};

export type PostWithAuthor = CommunityPost & {
  author?: { id: string; firstName: string | null; lastName: string | null; profileImageUrl: string | null } | null;
  isLiked?: boolean;
};

export type CommentWithAuthor = CommunityPostComment & {
  author?: { id: string; firstName: string | null; lastName: string | null; profileImageUrl: string | null } | null;
};
