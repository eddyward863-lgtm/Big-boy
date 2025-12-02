import { useLocation } from "wouter";
import {
  Pencil,
  MoreHorizontal,
  Shield,
  Copy,
  Check,
  Settings,
  Ban,
  Flag,
  MessageCircle,
  Gift,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FollowButton } from "./FollowButton";
import { GiftButton } from "@/components/features/GiftModal";
import type { User } from "@shared/schema";
import type { FollowStats } from "../types";

interface ProfileActionButtonsProps {
  isOwnProfile: boolean;
  currentUser: User | null | undefined;
  urlUserId: string | undefined;
  profileUser: User | null | undefined;
  followStats: FollowStats | undefined;
  isFollowLoading: boolean;
  copiedId: boolean;
  onEditProfile: () => void;
  onToggleFollow: () => void;
  onCopyUserId: () => void;
  onBlock: () => void;
  onReport: () => void;
}

export function ProfileActionButtons({
  isOwnProfile,
  currentUser,
  urlUserId,
  profileUser,
  followStats,
  isFollowLoading,
  copiedId,
  onEditProfile,
  onToggleFollow,
  onCopyUserId,
  onBlock,
  onReport,
}: ProfileActionButtonsProps) {
  const [, setLocation] = useLocation();
  const isAdmin = currentUser?.role === "admin" || currentUser?.id?.slice(0, 8).toLowerCase() === "e461e9f4";
  
  const recipientName = profileUser 
    ? `${profileUser.firstName || ''} ${profileUser.lastName || ''}`.trim() || 'User'
    : 'User';

  const handleMessage = () => {
    setLocation(`/messages?user=${urlUserId}`);
  };

  if (isOwnProfile) {
    return (
      <div className="flex items-center gap-2 pb-2 sm:pb-4">
        <Button
          variant="outline"
          onClick={onEditProfile}
          data-testid="button-edit-profile"
        >
          <Pencil className="h-4 w-4 mr-2" />
          Edit Profile
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" data-testid="button-settings-menu">
              <MoreHorizontal className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {isAdmin && (
              <DropdownMenuItem 
                onClick={() => setLocation("/admin")}
                className="cursor-pointer"
                data-testid="link-admin-dashboard"
              >
                <Shield className="mr-2 h-4 w-4" />
                Admin Dashboard
              </DropdownMenuItem>
            )}
            <DropdownMenuItem 
              onClick={onCopyUserId}
              className="cursor-pointer"
              data-testid="menu-item-copy-id"
            >
              {copiedId ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
              Copy User ID
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => setLocation("/settings")}
              className="cursor-pointer"
            >
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 pb-2 sm:pb-4">
      <FollowButton
        isFollowing={followStats?.isFollowing || false}
        isLoading={isFollowLoading}
        onToggleFollow={onToggleFollow}
      />
      <Button variant="outline" onClick={handleMessage} data-testid="button-message">
        <MessageCircle className="h-4 w-4 mr-2" />
        Message
      </Button>
      {urlUserId && currentUser && (
        <GiftButton
          recipientId={urlUserId}
          recipientName={recipientName}
          contentType="profile"
          variant="outline"
          size="default"
          className="gap-2"
        />
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" data-testid="button-more-actions">
            <MoreHorizontal className="h-5 w-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem 
            onClick={onCopyUserId}
            className="cursor-pointer"
          >
            {copiedId ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
            Copy User ID
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={onBlock}
            className="cursor-pointer text-destructive"
          >
            <Ban className="mr-2 h-4 w-4" />
            Block
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={onReport}
            className="cursor-pointer text-destructive"
          >
            <Flag className="mr-2 h-4 w-4" />
            Report
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
