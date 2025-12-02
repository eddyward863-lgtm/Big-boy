import type { User, SocialPost, Product, Story } from "@shared/schema";
import { z } from "zod";
import { updateUserProfileSchema } from "@shared/schema";

export type UpdateProfileData = z.infer<typeof updateUserProfileSchema>;

export type PostWithAuthor = SocialPost & { 
  author: User;
  isLiked?: boolean;
  isReposted?: boolean;
  isBookmarked?: boolean;
  isFollowingAuthor?: boolean;
  viewsCount?: number;
  sharesCount?: number;
};

export interface FollowStats {
  followerCount: number;
  followingCount: number;
  isFollowing: boolean;
  likesReceivedCount: number;
  profileViewsCount: number;
}

export type ProfileUser = User;

export type StoryWithAuthor = Story & { author: User; hasViewed?: boolean };
