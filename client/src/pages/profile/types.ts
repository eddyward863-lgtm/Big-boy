import type { User, SocialPost, Product, Story } from "@shared/schema";
import { z } from "zod";
import { updateUserProfileSchema } from "@shared/schema";

export type UpdateProfileData = z.infer<typeof updateUserProfileSchema>;

export type PostWithAuthor = SocialPost & { author: User };

export interface FollowStats {
  followerCount: number;
  followingCount: number;
  isFollowing: boolean;
}

export interface ProfileUser extends User {
  latitude?: number;
  longitude?: number;
  gender?: string;
  instagramHandle?: string;
  tiktokHandle?: string;
}

export type StoryWithAuthor = Story & { author: User; hasViewed?: boolean };
