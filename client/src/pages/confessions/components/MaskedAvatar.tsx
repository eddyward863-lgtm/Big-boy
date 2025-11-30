import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Eye } from "lucide-react";

interface MaskedAvatarProps {
  size?: "sm" | "md";
}

export function MaskedAvatar({ size = "md" }: MaskedAvatarProps) {
  const sizeClasses = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  return (
    <Avatar className={sizeClasses}>
      <AvatarFallback className="bg-purple-500/20 text-purple-600 dark:text-purple-400">
        <Eye className={size === "sm" ? "h-4 w-4" : "h-5 w-5"} />
      </AvatarFallback>
    </Avatar>
  );
}
