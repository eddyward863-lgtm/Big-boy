import type { User, SocialPost, SponsoredAd } from "@shared/schema";

export type Draft = {
  id: string;
  content: string;
  createdAt: string;
};

export type PostWithAuthor = SocialPost & {
  author: User;
  isLiked?: boolean;
  isFollowingAuthor?: boolean;
  isReposted?: boolean;
  isBookmarked?: boolean;
  engagementScore?: string;
  viewsCount?: number;
  sharesCount?: number;
};

export type Comment = {
  id: string;
  content: string;
  authorId: string;
  createdAt: string;
  author: User;
};

export type MediaPreview = {
  url: string;
  type: 'image' | 'video';
};

export type FeedTab = 'for_you' | 'following' | 'bookmarks';

export type { SponsoredAd };
