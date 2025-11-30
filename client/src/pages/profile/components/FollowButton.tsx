import { Loader2, UserPlus, UserMinus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FollowButtonProps {
  isFollowing: boolean;
  isLoading: boolean;
  onToggleFollow: () => void;
}

export function FollowButton({ isFollowing, isLoading, onToggleFollow }: FollowButtonProps) {
  return (
    <Button
      variant={isFollowing ? "outline" : "default"}
      onClick={onToggleFollow}
      disabled={isLoading}
      data-testid="button-follow"
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isFollowing ? (
        <>
          <UserMinus className="h-4 w-4 mr-2" />
          Unfollow
        </>
      ) : (
        <>
          <UserPlus className="h-4 w-4 mr-2" />
          Follow
        </>
      )}
    </Button>
  );
}
