import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { 
  BookmarksHeader, 
  BookmarksSkeleton, 
  EmptyBookmarks, 
  BookmarksList 
} from "./components";
import { 
  useBookmarks, 
  useUnbookmark, 
  useLikePost, 
  useRepostPost, 
  useAddComment 
} from "./hooks";
import type { CommentTextState } from "./types";

export default function BookmarksPage() {
  const { user } = useAuth();
  const [commentText, setCommentText] = useState<CommentTextState>({});
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [repostedPosts, setRepostedPosts] = useState<Set<string>>(new Set());

  const { data: bookmarks, isLoading } = useBookmarks();
  const unbookmarkMutation = useUnbookmark();
  const likeMutation = useLikePost();
  const repostMutation = useRepostPost();
  const commentMutation = useAddComment();

  const handleLike = (postId: string) => {
    setLikedPosts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(postId)) {
        newSet.delete(postId);
      } else {
        newSet.add(postId);
      }
      return newSet;
    });
    likeMutation.mutate(postId);
  };

  const handleRepost = (postId: string) => {
    setRepostedPosts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(postId)) {
        newSet.delete(postId);
      } else {
        newSet.add(postId);
      }
      return newSet;
    });
    repostMutation.mutate(postId);
  };

  const handleComment = (postId: string, content: string) => {
    commentMutation.mutate({ postId, content });
  };

  const handleCommentTextChange = (postId: string, text: string) => {
    setCommentText(prev => ({ ...prev, [postId]: text }));
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-xl">
        <BookmarksHeader bookmarkCount={bookmarks?.length || 0} />

        {isLoading ? (
          <BookmarksSkeleton />
        ) : bookmarks && bookmarks.length > 0 ? (
          <BookmarksList
            bookmarks={bookmarks}
            currentUser={user ?? null}
            likedPosts={likedPosts}
            repostedPosts={repostedPosts}
            commentText={commentText}
            onCommentTextChange={handleCommentTextChange}
            onLike={handleLike}
            onRepost={handleRepost}
            onUnbookmark={(postId) => unbookmarkMutation.mutate(postId)}
            onComment={handleComment}
            isUnbookmarking={unbookmarkMutation.isPending}
            isLiking={likeMutation.isPending}
            isReposting={repostMutation.isPending}
            isCommenting={commentMutation.isPending}
          />
        ) : (
          <EmptyBookmarks />
        )}

        <div className="h-24 md:h-8" />
      </div>
    </div>
  );
}
