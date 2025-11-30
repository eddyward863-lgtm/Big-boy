import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { StoryWithAuthor, UserWithStories } from "../types";

export function useStoriesData() {
  const { user } = useAuth();

  const usersWithStoriesQuery = useQuery<UserWithStories[]>({
    queryKey: ["/api/stories/users"],
    enabled: !!user,
  });

  const allStoriesQuery = useQuery<StoryWithAuthor[]>({
    queryKey: ["/api/stories"],
    enabled: !!user,
  });

  const ownStoriesQuery = useQuery<StoryWithAuthor[]>({
    queryKey: ["/api/stories/user", user?.id],
    enabled: !!user?.id,
  });

  return {
    usersWithStories: usersWithStoriesQuery.data,
    usersLoading: usersWithStoriesQuery.isLoading,
    allStories: allStoriesQuery.data,
    ownStories: ownStoriesQuery.data,
    hasOwnStory: ownStoriesQuery.data && ownStoriesQuery.data.length > 0,
  };
}

export function useStoryMutations() {
  const { toast } = useToast();

  const viewMutation = useMutation({
    mutationFn: async (storyId: string) => {
      return apiRequest("POST", `/api/stories/${storyId}/view`);
    },
  });

  const reactMutation = useMutation({
    mutationFn: async ({ storyId, reaction }: { storyId: string; reaction: string }) => {
      return apiRequest("POST", `/api/stories/${storyId}/react`, { reaction });
    },
    onSuccess: () => {
      toast({ title: "Reaction sent!" });
    },
  });

  const replyMutation = useMutation({
    mutationFn: async ({ storyId, content }: { storyId: string; content: string }) => {
      return apiRequest("POST", `/api/stories/${storyId}/reply`, { content });
    },
    onSuccess: () => {
      toast({ title: "Reply sent!" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (storyId: string) => {
      return apiRequest("DELETE", `/api/stories/${storyId}`);
    },
    onSuccess: () => {
      toast({ title: "Story deleted" });
      queryClient.invalidateQueries({ queryKey: ["/api/stories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stories/users"] });
    },
  });

  return {
    viewMutation,
    reactMutation,
    replyMutation,
    deleteMutation,
  };
}

export function useCreateStory() {
  const { toast } = useToast();

  const createMutation = useMutation({
    mutationFn: async ({
      formData,
      onProgress,
    }: {
      formData: FormData;
      onProgress?: (percent: number) => void;
    }) => {
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener("progress", (event) => {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 100);
            onProgress?.(percent);
          }
        });

        xhr.addEventListener("load", () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(JSON.parse(xhr.responseText));
          } else {
            try {
              const error = JSON.parse(xhr.responseText);
              reject(new Error(error.message || "Failed to create story"));
            } catch {
              reject(new Error("Failed to create story"));
            }
          }
        });

        xhr.addEventListener("error", () => {
          reject(new Error("Network error occurred"));
        });

        xhr.open("POST", "/api/stories");
        xhr.withCredentials = true;
        xhr.send(formData);
      });
    },
    onSuccess: () => {
      toast({ title: "Story posted!" });
      queryClient.invalidateQueries({ queryKey: ["/api/stories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stories/users"] });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  return createMutation;
}
