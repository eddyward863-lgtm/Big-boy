import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { StoriesBar, StoryViewer } from "./components";
import type { StoryWithAuthor } from "./types";

export default function StoriesPage() {
  const { user } = useAuth();
  const [selectedStories, setSelectedStories] = useState<StoryWithAuthor[] | null>(null);
  
  if (!user) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <p className="text-muted-foreground">Please log in to view stories</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="border-b">
        <StoriesBar 
          onViewStory={(stories) => setSelectedStories(stories)}
        />
      </div>
      
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center text-muted-foreground">
          <p className="text-lg mb-2">Click on a story to view</p>
          <p>Stories disappear after 24 hours</p>
        </div>
      </div>
      
      {selectedStories && (
        <StoryViewer
          stories={selectedStories}
          onClose={() => setSelectedStories(null)}
          currentUserId={user.id}
        />
      )}
    </div>
  );
}

export { StoriesBar, StoryViewer } from "./components";
export { CreateStoryDialog } from "./components";
export type { StoryWithAuthor, UserWithStories } from "./types";
