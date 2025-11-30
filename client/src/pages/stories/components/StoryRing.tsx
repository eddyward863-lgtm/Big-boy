import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus } from "lucide-react";
import type { User } from "@shared/schema";

interface StoryRingProps {
  user: User;
  hasUnviewed: boolean;
  isOwn?: boolean;
  onClick: () => void;
  size?: "sm" | "md" | "lg";
}

export function StoryRing({ 
  user, 
  hasUnviewed, 
  isOwn,
  onClick,
  size = "md"
}: StoryRingProps) {
  const sizeClasses = {
    sm: "w-12 h-12",
    md: "w-16 h-16",
    lg: "w-20 h-20",
  };
  
  const ringClasses = hasUnviewed 
    ? "ring-2 ring-[#16a34a] ring-offset-2 ring-offset-background" 
    : "ring-2 ring-muted ring-offset-2 ring-offset-background";

  const initials = user.firstName && user.lastName 
    ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
    : user.email.substring(0, 2).toUpperCase();

  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1 min-w-[72px]"
      data-testid={`story-ring-${user.id}`}
    >
      <div className={`relative ${sizeClasses[size]} rounded-full ${ringClasses}`}>
        <Avatar className="w-full h-full">
          <AvatarImage src={user.profileImageUrl || undefined} alt={user.firstName || user.email} />
          <AvatarFallback className="text-xs bg-muted">{initials}</AvatarFallback>
        </Avatar>
        {isOwn && (
          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#16a34a] rounded-full flex items-center justify-center border-2 border-background">
            <Plus className="w-3 h-3 text-white" />
          </div>
        )}
      </div>
      <span className="text-xs truncate max-w-[64px] text-muted-foreground">
        {isOwn ? "Your story" : user.firstName || user.email.split("@")[0]}
      </span>
    </button>
  );
}
