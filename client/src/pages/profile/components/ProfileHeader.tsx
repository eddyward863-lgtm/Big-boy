import { useRef, useState } from "react";
import { Camera, Eye, BadgeCheck, AtSign, MapPin, Calendar, Share2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { SiInstagram } from "react-icons/si";
import { Music } from "lucide-react";
import { ProfileAvatar } from "./ProfileAvatar";
import { ProfileStats } from "./ProfileStats";
import { LocationBadge } from "@/components/features/LocationBadge";
import type { ProfileUser, FollowStats, StoryWithAuthor } from "../types";
import { formatJoinDate, isEKSUPlugAccount, getFullName, getUserInitials, formatCount } from "../utils";
import { Button } from "@/components/ui/button";

function ShareProfileButton({ username, fullName }: { username: string; fullName: string }) {
  const { toast } = useToast();
  
  const handleShare = async () => {
    const profileUrl = `${window.location.origin}/profile/${username}`;
    
    try {
      if (typeof navigator.share === 'function') {
        const shareData = {
          title: `${fullName} on EKSU Marketplace`,
          text: `Check out ${fullName}'s profile on EKSU Marketplace`,
          url: profileUrl,
        };
        
        const canShare = typeof navigator.canShare === 'function' ? navigator.canShare(shareData) : true;
        if (canShare) {
          await navigator.share(shareData);
          return;
        }
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
    }
    
    try {
      await navigator.clipboard.writeText(profileUrl);
      toast({ title: "Profile link copied!" });
    } catch {
      toast({ title: "Unable to share", variant: "destructive" });
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleShare}
      className="h-7 px-2 text-muted-foreground"
      data-testid="button-share-profile"
    >
      <Share2 className="h-4 w-4 mr-1" />
      Share
    </Button>
  );
}

interface ProfileHeaderProps {
  user: ProfileUser;
  coverPhoto: string | null;
  previewUrl: string | null;
  canEdit: boolean;
  isOwnProfile: boolean;
  isPreviewMode: boolean;
  hasActiveStories: boolean;
  hasUnviewedStories: boolean;
  followStats: FollowStats | undefined;
  shouldHideFollowStats: boolean;
  onCoverSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onAvatarClick: () => void;
  onFileSelect: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onViewCover: () => void;
  onViewAvatar: () => void;
  onAddUsername: () => void;
  children?: React.ReactNode;
}

export function ProfileHeader({
  user,
  coverPhoto,
  previewUrl,
  canEdit,
  isOwnProfile,
  isPreviewMode,
  hasActiveStories,
  hasUnviewedStories,
  followStats,
  shouldHideFollowStats,
  onCoverSelect,
  onAvatarClick,
  onFileSelect,
  onViewCover,
  onViewAvatar,
  onAddUsername,
  children,
}: ProfileHeaderProps) {
  const coverInputRef = useRef<HTMLInputElement>(null);
  const isOfficialEKSUPlug = isEKSUPlugAccount(user);
  const isSystemAccount = user.isSystemAccount === true;
  const isVerified = user.isVerified || user.ninVerified || isSystemAccount;
  const fullName = getFullName(user, isOfficialEKSUPlug);

  return (
    <div className="relative">
      <div 
        className={`relative w-full overflow-hidden ${isSystemAccount ? 'bg-gradient-to-br from-yellow-500/30 via-amber-400/20 to-background' : ''}`}
        style={{
          aspectRatio: '16/5',
          backgroundImage: coverPhoto 
            ? `url(${coverPhoto})` 
            : isSystemAccount
              ? undefined
              : 'linear-gradient(135deg, hsl(var(--primary)/0.3) 0%, hsl(var(--primary)/0.1) 50%, hsl(var(--background)) 100%)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-background" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        
        {canEdit && (
          <>
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/30 transition-colors group"
              data-testid="button-change-cover"
            >
              <div className="p-3 rounded-full bg-black/40 text-white backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="h-6 w-6" />
              </div>
            </button>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={onCoverSelect}
              className="hidden"
              data-testid="input-cover-file"
            />
          </>
        )}
        
        {!canEdit && coverPhoto && (
          <button
            type="button"
            onClick={onViewCover}
            className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/20 transition-colors"
            data-testid="button-view-cover"
          />
        )}
        
        {isPreviewMode && isOwnProfile && (
          <div className="absolute top-4 right-4 z-10">
            <Badge variant="secondary" className="gap-1.5 bg-black/40 text-white backdrop-blur-sm border-0">
              <Eye className="h-3 w-3" />
              Preview Mode
            </Badge>
          </div>
        )}
      </div>

      <div className="container mx-auto px-4 max-w-4xl relative">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 -mt-16 md:-mt-20 relative z-10">
          <div className="flex items-end gap-4">
            <ProfileAvatar
              user={user}
              previewUrl={previewUrl}
              hasActiveStories={hasActiveStories}
              hasUnviewedStories={hasUnviewedStories}
              canEdit={canEdit}
              onAvatarClick={onAvatarClick}
              onFileSelect={onFileSelect}
              onViewAvatar={onViewAvatar}
            />
            
            <div className="pb-2 sm:pb-4">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl md:text-2xl font-bold" data-testid="text-display-name">
                  {fullName}
                </h1>
                {isVerified && (
                  <BadgeCheck 
                    className={`h-5 w-5 md:h-6 md:w-6 ${isSystemAccount ? 'text-yellow-500' : 'text-primary'}`} 
                    data-testid="icon-verified"
                  />
                )}
              </div>
              
              {isSystemAccount && (
                <Badge className="mt-1 bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 border-yellow-500/30">
                  Official Account
                </Badge>
              )}
              
              {user.username ? (
                <p className="text-muted-foreground text-sm md:text-base" data-testid="text-username">
                  @{user.username}
                </p>
              ) : isOwnProfile ? (
                <button
                  onClick={onAddUsername}
                  className="text-primary text-sm hover:underline flex items-center gap-1"
                  data-testid="button-add-username"
                >
                  <AtSign className="h-3 w-3" />
                  Add username
                </button>
              ) : (
                <p className="text-muted-foreground text-sm" data-testid="text-username-fallback">
                  @{user.email?.split("@")[0]}
                </p>
              )}
            </div>
          </div>

          {children}
        </div>

        <motion.div 
          className="mt-6 space-y-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {user.bio && (
            <p className="text-sm md:text-base" data-testid="text-bio">
              {user.bio}
            </p>
          )}

          {(user.instagramHandle || user.tiktokHandle) && (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              {user.instagramHandle && (
                <a
                  href={`https://instagram.com/${user.instagramHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="link-instagram"
                >
                  <SiInstagram className="h-4 w-4" />
                  <span>@{user.instagramHandle}</span>
                </a>
              )}
              {user.tiktokHandle && (
                <a
                  href={`https://tiktok.com/@${user.tiktokHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="link-tiktok"
                >
                  <Music className="h-4 w-4" />
                  <span>@{user.tiktokHandle}</span>
                </a>
              )}
            </div>
          )}
          
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            {user.latitude && user.longitude && (
              <LocationBadge
                latitude={user.latitude}
                longitude={user.longitude}
                variant="default"
              />
            )}
            {user.location && !user.latitude && (
              <span className="flex items-center gap-1" data-testid="text-location">
                <MapPin className="h-4 w-4" />
                {user.location}
              </span>
            )}
            
            {user.createdAt && (
              <span className="flex items-center gap-1" data-testid="text-join-date">
                <Calendar className="h-4 w-4" />
                Joined {formatJoinDate(user.createdAt)}
              </span>
            )}
            
            {isOwnProfile && followStats?.profileViewsCount !== undefined && followStats.profileViewsCount > 0 && (
              <span className="flex items-center gap-1" data-testid="text-profile-views-header">
                <Eye className="h-4 w-4" />
                {formatCount(followStats.profileViewsCount)} profile views
              </span>
            )}
            
            <ShareProfileButton username={user.username || user.id} fullName={fullName} />
          </div>
          
          <ProfileStats followStats={followStats} userId={user.id} shouldHide={shouldHideFollowStats} />
        </motion.div>
      </div>
    </div>
  );
}
