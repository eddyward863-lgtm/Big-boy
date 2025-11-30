import type { User, Story } from "@shared/schema";

export type StoryWithAuthor = Story & { 
  author: User; 
  hasViewed?: boolean;
};

export type UserWithStories = {
  user: User;
  storyCount: number;
  hasUnviewed: boolean;
  latestStoryAt: string;
};
