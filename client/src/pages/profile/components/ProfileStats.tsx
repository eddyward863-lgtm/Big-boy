import { formatCount } from "../utils";
import type { FollowStats } from "../types";

interface ProfileStatsProps {
  followStats: FollowStats | undefined;
  shouldHide?: boolean;
}

export function ProfileStats({ followStats, shouldHide = false }: ProfileStatsProps) {
  if (shouldHide) {
    return null;
  }

  return (
    <div className="flex items-center gap-4 text-sm">
      <button 
        className="hover:underline"
        onClick={() => {}}
        data-testid="button-following-count"
      >
        <span className="font-semibold">{formatCount(followStats?.followingCount || 0)}</span>
        <span className="text-muted-foreground ml-1">Following</span>
      </button>
      <button 
        className="hover:underline"
        onClick={() => {}}
        data-testid="button-follower-count"
      >
        <span className="font-semibold">{formatCount(followStats?.followerCount || 0)}</span>
        <span className="text-muted-foreground ml-1">Followers</span>
      </button>
    </div>
  );
}
