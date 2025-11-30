import { useRef } from "react";
import { motion } from "framer-motion";
import { Camera, Eye } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import eksuplugLogo from "/favicon.png";
import type { ProfileUser, StoryWithAuthor } from "../types";
import { getUserInitials, isEKSUPlugAccount } from "../utils";

interface ProfileAvatarProps {
  user: ProfileUser;
  previewUrl: string | null;
  hasActiveStories: boolean;
  hasUnviewedStories: boolean;
  canEdit: boolean;
  onAvatarClick: () => void;
  onFileSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onViewAvatar: () => void;
}

export function ProfileAvatar({
  user,
  previewUrl,
  hasActiveStories,
  hasUnviewedStories,
  canEdit,
  onAvatarClick,
  onFileSelect,
  onViewAvatar,
}: ProfileAvatarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isOfficialEKSUPlug = isEKSUPlugAccount(user);
  const isSystemAccount = user.isSystemAccount === true;
  const initials = isOfficialEKSUPlug ? "EP" : getUserInitials(user);

  return (
    <div className="relative group">
      <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 300 }}
        onClick={hasActiveStories ? onAvatarClick : undefined}
        className={hasActiveStories ? "cursor-pointer" : ""}
      >
        <div 
          className={`rounded-full p-1 ${
            hasActiveStories 
              ? hasUnviewedStories 
                ? 'bg-gradient-to-tr from-[#16a34a] via-[#22c55e] to-[#16a34a]' 
                : 'bg-muted'
              : ''
          }`}
        >
          <Avatar className={`h-28 w-28 md:h-36 md:w-36 ring-4 ring-background shadow-2xl ${isSystemAccount ? 'ring-yellow-500/50' : ''}`}>
            <AvatarImage src={isOfficialEKSUPlug ? eksuplugLogo : (previewUrl || user.profileImageUrl || undefined)} />
            <AvatarFallback className={`text-3xl md:text-4xl font-bold ${isSystemAccount ? 'bg-gradient-to-br from-yellow-500/30 to-amber-400/20' : 'bg-gradient-to-br from-primary/20 to-primary/5'}`}>
              {initials}
            </AvatarFallback>
          </Avatar>
        </div>
      </motion.div>
      {canEdit && (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="absolute bottom-1 right-1 p-2 rounded-full bg-background border shadow-md hover-elevate active-elevate-2 transition-all"
          data-testid="button-change-avatar"
        >
          <Camera className="h-4 w-4" />
        </button>
      )}
      {!canEdit && user.profileImageUrl && (
        <button
          type="button"
          onClick={onViewAvatar}
          className="absolute bottom-1 right-1 p-2 rounded-full bg-background/80 border shadow-md hover:bg-background transition-all"
          data-testid="button-view-avatar"
        >
          <Eye className="h-4 w-4" />
        </button>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={onFileSelect}
        className="hidden"
        data-testid="input-avatar-file"
      />
    </div>
  );
}
