import type { User, SocialPost, SponsoredAd } from "@shared/schema";
import type { ReactionType } from "./constants";

export type Draft = {
  id: string;
  content: string;
  createdAt: string;
  poll?: PollData;
};

export type PollOption = {
  id: string;
  text: string;
  votes: number;
};

export type PollData = {
  options: PollOption[];
  duration: number;
  endsAt?: string;
  totalVotes?: number;
  userVotedOption?: string;
};

export type ReactionCount = {
  type: ReactionType;
  count: number;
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
  poll?: PollData;
  reactions?: ReactionCount[];
  userReaction?: ReactionType;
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
