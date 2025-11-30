import type { User, SocialPost, PostBookmark } from "@shared/schema";

export type BookmarkWithPost = PostBookmark & { 
  post: SocialPost; 
  author: User;
};

export type Comment = {
  id: string;
  content: string;
  authorId: string;
  createdAt: string;
  author: User;
};

export type CommentTextState = Record<string, string>;
