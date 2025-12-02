import { useState } from "react";
import { Heart, Eye, Gift } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { formatCount } from "../utils";
import type { FollowStats } from "../types";
import { FollowersDialog } from "./FollowersDialog";
import { 
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type DialogType = "followers" | "following" | null;

interface CreatorStats {
  totalReceived: number;
  totalGifted: number;
  giftsReceivedCount: number;
  topGiftsReceived: {
    giftName: string;
    giftEmoji: string;
    amount: number;
    isAnonymous: boolean;
    senderName: string | null;
  }[];
}

interface ProfileStatsProps {
  followStats: FollowStats | undefined;
  userId: string;
  shouldHide?: boolean;
}

export function ProfileStats({ followStats, userId, shouldHide = false }: ProfileStatsProps) {
  const [openDialog, setOpenDialog] = useState<DialogType>(null);

  const { data: creatorStats } = useQuery<CreatorStats>({
    queryKey: ["/api/users", userId, "creator-stats"],
    enabled: !!userId,
  });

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
        {creatorStats && creatorStats.totalReceived > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="flex items-center gap-1 cursor-help" data-testid="text-tokens-received">
                <Gift className="h-3.5 w-3.5 text-amber-500" />
                <span className="font-semibold text-amber-600 dark:text-amber-400">
                  {formatCount(creatorStats.totalReceived)}
                </span>
                <span className="text-muted-foreground">Tokens</span>
              </span>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-xs">
              <div className="space-y-1">
                <p className="font-medium">Creator Earnings</p>
                <p className="text-xs text-muted-foreground">
                  {creatorStats.giftsReceivedCount} gifts received
                </p>
                {creatorStats.topGiftsReceived.length > 0 && (
                  <div className="pt-1 border-t">
                    <p className="text-xs font-medium mb-1">Recent gifts:</p>
                    {creatorStats.topGiftsReceived.slice(0, 3).map((gift, i) => (
                      <p key={i} className="text-xs text-muted-foreground">
                        {gift.giftEmoji} {gift.giftName} 
                        {gift.senderName && ` from ${gift.senderName}`}
                        {gift.isAnonymous && ' (Anonymous)'}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </TooltipContent>
          </Tooltip>
        )}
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
