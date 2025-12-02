import { useState } from "react";
import { Heart, Eye } from "lucide-react";
import { formatCount } from "../utils";
import type { FollowStats } from "../types";
import { FollowersDialog } from "./FollowersDialog";

type DialogType = "followers" | "following" | null;

interface ProfileStatsProps {
  followStats: FollowStats | undefined;
  userId: string;
  shouldHide?: boolean;
}

export function ProfileStats({ followStats, userId, shouldHide = false }: ProfileStatsProps) {
  const [openDialog, setOpenDialog] = useState<DialogType>(null);

  if (shouldHide) {
    return null;
  }

  const handleOpenFollowing = () => {
    setOpenDialog("following");
  };

  const handleOpenFollowers = () => {
    setOpenDialog("followers");
  };

  const handleCloseDialog = () => {
    setOpenDialog(null);
  };

  return (
    <>
      <div className="flex items-center gap-4 text-sm flex-wrap">
        <button 
          className="hover:underline"
          onClick={handleOpenFollowing}
          data-testid="button-following-count"
        >
          <span className="font-semibold">{formatCount(followStats?.followingCount || 0)}</span>
          <span className="text-muted-foreground ml-1">Following</span>
        </button>
        <button 
          className="hover:underline"
          onClick={handleOpenFollowers}
          data-testid="button-follower-count"
        >
          <span className="font-semibold">{formatCount(followStats?.followerCount || 0)}</span>
          <span className="text-muted-foreground ml-1">Followers</span>
        </button>
        <span className="flex items-center gap-1" data-testid="text-likes-received">
          <Heart className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="font-semibold">{formatCount(followStats?.likesReceivedCount || 0)}</span>
          <span className="text-muted-foreground">Likes</span>
        </span>
        <span className="flex items-center gap-1" data-testid="text-profile-views">
          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="font-semibold">{formatCount(followStats?.profileViewsCount || 0)}</span>
          <span className="text-muted-foreground">Views</span>
        </span>
      </div>

      {openDialog && (
        <FollowersDialog
          userId={userId}
          type={openDialog}
          isOpen={true}
          onClose={handleCloseDialog}
        />
      )}
    </>
  );
}
