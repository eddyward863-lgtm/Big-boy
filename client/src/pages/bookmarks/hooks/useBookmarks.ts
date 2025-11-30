import { useQuery } from "@tanstack/react-query";
import type { BookmarkWithPost, Comment } from "../types";

export function useBookmarks() {
  return useQuery<BookmarkWithPost[]>({
    queryKey: ["/api/users/me/bookmarks"],
  });
}

export function useBookmarkComments(postId: string | null) {
  return useQuery<Comment[]>({
    queryKey: ["/api/social-posts", postId, "comments"],
    enabled: !!postId,
  });
}
