import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { DEFAULT_FILTERS, DEFAULT_READER_SETTINGS } from "../constants";
import type { Novel, Chapter, ReadingProgress, NovelRating, LibraryFilters, ReaderSettings } from "../types";

export function useLibraryFilters() {
  const [filters, setFilters] = useState<LibraryFilters>(DEFAULT_FILTERS);

  const handleFilterChange = useCallback((key: keyof LibraryFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.genre !== "all" ||
      filters.status !== "all" ||
      filters.sort !== "popular" ||
      filters.search !== ""
    );
  }, [filters]);

  return {
    filters,
    setFilters,
    handleFilterChange,
    resetFilters,
    hasActiveFilters,
  };
}

export function useFeaturedNovels() {
  return useQuery<Novel[]>({
    queryKey: ["/api/library/novels/featured"],
  });
}

export function useTrendingNovels() {
  return useQuery<Novel[]>({
    queryKey: ["/api/library/novels/trending"],
  });
}

export function useRecentlyUpdatedNovels() {
  return useQuery<Novel[]>({
    queryKey: ["/api/library/novels/recently-updated"],
  });
}

export function useContinueReading() {
  return useQuery<ReadingProgress[]>({
    queryKey: ["/api/library/continue-reading"],
  });
}

export function useNovels(filters: LibraryFilters, limit = 20, offset = 0) {
  const queryParams: Record<string, string | number> = {
    limit,
    offset,
    sort: filters.sort,
  };
  if (filters.genre !== "all") queryParams.genre = filters.genre;
  if (filters.status !== "all") queryParams.status = filters.status;
  if (filters.search) queryParams.search = filters.search;

  return useQuery<{ novels: Novel[]; total: number; hasMore: boolean }>({
    queryKey: ["/api/library/novels", queryParams],
  });
}

export function useNovel(id: string) {
  return useQuery<Novel>({
    queryKey: ["/api/library/novels", id],
    enabled: !!id,
  });
}

export function useNovelChapters(novelId: string) {
  return useQuery<Chapter[]>({
    queryKey: ["/api/library/novels", novelId, "chapters"],
    enabled: !!novelId,
  });
}

export function useChapter(chapterId: string) {
  return useQuery<Chapter>({
    queryKey: ["/api/library/chapters", chapterId],
    enabled: !!chapterId,
  });
}

export function useNovelRatings(novelId: string) {
  return useQuery<NovelRating[]>({
    queryKey: ["/api/library/novels", novelId, "ratings"],
    enabled: !!novelId,
  });
}

export function useSimilarNovels(novelId: string) {
  return useQuery<Novel[]>({
    queryKey: ["/api/library/novels", novelId, "similar"],
    enabled: !!novelId,
  });
}

export function useMyBookmarks() {
  return useQuery<Novel[]>({
    queryKey: ["/api/library/my-bookmarks"],
  });
}

export function useToggleBookmark() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (novelId: string) => {
      return apiRequest<{ bookmarked: boolean }>(`/api/library/novels/${novelId}/bookmark`, {
        method: "POST",
      });
    },
    onSuccess: (data, novelId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/library/novels", novelId] });
      queryClient.invalidateQueries({ queryKey: ["/api/library/my-bookmarks"] });
      toast({
        title: data.bookmarked ? "Bookmarked" : "Removed from bookmarks",
        description: data.bookmarked
          ? "Novel added to your library"
          : "Novel removed from your library",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update bookmark",
        variant: "destructive",
      });
    },
  });
}

export function useToggleLike() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (novelId: string) => {
      return apiRequest<{ liked: boolean }>(`/api/library/novels/${novelId}/like`, {
        method: "POST",
      });
    },
    onSuccess: (data, novelId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/library/novels", novelId] });
      toast({
        title: data.liked ? "Liked" : "Unliked",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update like",
        variant: "destructive",
      });
    },
  });
}

export function useRateNovel() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      novelId,
      rating,
      review,
    }: {
      novelId: string;
      rating: number;
      review?: string;
    }) => {
      return apiRequest(`/api/library/novels/${novelId}/rating`, {
        method: "POST",
        body: JSON.stringify({ rating, review }),
      });
    },
    onSuccess: (_, { novelId }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/library/novels", novelId] });
      queryClient.invalidateQueries({ queryKey: ["/api/library/novels", novelId, "ratings"] });
      toast({
        title: "Rating submitted",
        description: "Thank you for your feedback!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit rating",
        variant: "destructive",
      });
    },
  });
}

export function useReaderSettings() {
  const [settings, setSettings] = useState<ReaderSettings>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("reader-settings");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return DEFAULT_READER_SETTINGS;
        }
      }
    }
    return DEFAULT_READER_SETTINGS;
  });

  const updateSettings = useCallback((updates: Partial<ReaderSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...updates };
      localStorage.setItem("reader-settings", JSON.stringify(next));
      return next;
    });
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_READER_SETTINGS);
    localStorage.setItem("reader-settings", JSON.stringify(DEFAULT_READER_SETTINGS));
  }, []);

  return { settings, updateSettings, resetSettings };
}
