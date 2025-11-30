import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { StoryRing } from "./StoryRing";
import { StoryViewer } from "./StoryViewer";
import { CreateStoryDialog } from "./CreateStoryDialog";
import { useStoriesData } from "../hooks";
import type { StoryWithAuthor } from "../types";

interface StoriesBarProps {
  onViewStory?: (stories: StoryWithAuthor[], startIndex: number) => void;
}

export function StoriesBar({ onViewStory }: StoriesBarProps) {
  const { user } = useAuth();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedUserStories, setSelectedUserStories] = useState<StoryWithAuthor[] | null>(null);
  
  const { usersWithStories, usersLoading, allStories, ownStories, hasOwnStory } = useStoriesData();
  
  const handleStoryClick = (userId: string) => {
    if (userId === user?.id) {
      if (hasOwnStory && ownStories) {
        if (onViewStory) {
          onViewStory(ownStories, 0);
        } else {
          setSelectedUserStories(ownStories);
        }
      } else {
        setShowCreateModal(true);
      }
    } else {
      const userStories = allStories?.filter(s => s.authorId === userId) || [];
      if (userStories.length > 0) {
        if (onViewStory) {
          onViewStory(userStories, 0);
        } else {
          setSelectedUserStories(userStories);
        }
      }
    }
  };
  
  if (!user) return null;

  return (
    <>
      <ScrollArea className="w-full">
        <div className="flex gap-3 p-3" data-testid="stories-bar">
          <StoryRing
            user={user}
            hasUnviewed={false}
            isOwn={true}
            onClick={() => handleStoryClick(user.id)}
          />
          
          {usersLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-1 min-w-[72px]">
                <Skeleton className="w-16 h-16 rounded-full" />
                <Skeleton className="w-12 h-3" />
              </div>
            ))
          ) : (
            usersWithStories?.filter(u => u.user.id !== user.id).map(({ user: storyUser, hasUnviewed }) => (
              <StoryRing
                key={storyUser.id}
                user={storyUser}
                hasUnviewed={hasUnviewed}
                onClick={() => handleStoryClick(storyUser.id)}
              />
            ))
          )}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
      
      <CreateStoryDialog
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
      
      {selectedUserStories && user && (
        <StoryViewer
          stories={selectedUserStories}
          onClose={() => setSelectedUserStories(null)}
          currentUserId={user.id}
        />
      )}
    </>
  );
}
