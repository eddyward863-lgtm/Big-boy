import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MediaFilters, MediaWithDetails, EpisodeWithLinks, MediaCommentWithAuthor } from "../types";

export function useMedia(filters: MediaFilters = {}) {
  const queryParams = new URLSearchParams();
  if (filters.type && filters.type !== "all") queryParams.set("type", filters.type);
  if (filters.genre) queryParams.set("genre", filters.genre);
  if (filters.year) queryParams.set("year", String(filters.year));
  if (filters.quality) queryParams.set("quality", filters.quality);
  if (filters.language) queryParams.set("language", filters.language);
  if (filters.search) queryParams.set("search", filters.search);
  if (filters.sort) queryParams.set("sort", filters.sort);

  return useQuery<MediaWithDetails[]>({
    queryKey: ["/api/media", filters],
    queryFn: async () => {
      const res = await fetch(`/api/media?${queryParams.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch media");
      return res.json();
    },
  });
}

export function useFeaturedMedia() {
  return useQuery<MediaWithDetails[]>({
    queryKey: ["/api/media/featured"],
  });
}

export function useMediaDetail(slug: string) {
  return useQuery<MediaWithDetails>({
    queryKey: ["/api/media", slug],
    queryFn: async () => {
      const res = await fetch(`/api/media/${slug}`);
      if (!res.ok) throw new Error("Failed to fetch media");
      return res.json();
    },
    enabled: !!slug,
  });
}

export function useMediaEpisodes(mediaId: string) {
  return useQuery<EpisodeWithLinks[]>({
    queryKey: ["/api/media", mediaId, "episodes"],
    queryFn: async () => {
      const res = await fetch(`/api/media/${mediaId}/episodes`);
      if (!res.ok) throw new Error("Failed to fetch episodes");
      return res.json();
    },
    enabled: !!mediaId,
  });
}

export function useMediaComments(mediaId: string) {
  return useQuery<MediaCommentWithAuthor[]>({
    queryKey: ["/api/media", mediaId, "comments"],
    queryFn: async () => {
      const res = await fetch(`/api/media/${mediaId}/comments`);
      if (!res.ok) throw new Error("Failed to fetch comments");
      return res.json();
    },
    enabled: !!mediaId,
  });
}

export function useMediaActions() {
  const { toast } = useToast();

  const likeMutation = useMutation({
    mutationFn: (mediaId: string) => apiRequest("POST", `/api/media/${mediaId}/like`),
    onSuccess: (_, mediaId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/media"] });
      toast({ title: "Added to likes" });
    },
    onError: () => toast({ title: "Failed to like", variant: "destructive" }),
  });

  const favoriteMutation = useMutation({
    mutationFn: (mediaId: string) => apiRequest("POST", `/api/media/${mediaId}/favorite`),
    onSuccess: (_, mediaId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/media"] });
      toast({ title: "Added to favorites" });
    },
    onError: () => toast({ title: "Failed to add to favorites", variant: "destructive" }),
  });

  const commentMutation = useMutation({
    mutationFn: ({ mediaId, content }: { mediaId: string; content: string }) =>
      apiRequest("POST", `/api/media/${mediaId}/comments`, { content }),
    onSuccess: (_, { mediaId }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/media", mediaId, "comments"] });
      toast({ title: "Comment posted" });
    },
    onError: () => toast({ title: "Failed to post comment", variant: "destructive" }),
  });

  const recordViewMutation = useMutation({
    mutationFn: (mediaId: string) => apiRequest("POST", `/api/media/${mediaId}/view`),
  });

  const updateProgressMutation = useMutation({
    mutationFn: ({ mediaId, episodeId, progress }: { mediaId: string; episodeId?: string; progress: number }) =>
      apiRequest("POST", `/api/media/${mediaId}/progress`, { episodeId, progress }),
  });

  return {
    likeMutation,
    favoriteMutation,
    commentMutation,
    recordViewMutation,
    updateProgressMutation,
  };
}

export function useWatchHistory() {
  return useQuery<(MediaWithDetails & { lastWatchedAt: string; progress: number })[]>({
    queryKey: ["/api/media/history"],
  });
}

export function useMyFavorites() {
  return useQuery<MediaWithDetails[]>({
    queryKey: ["/api/media/favorites"],
  });
}
