import { motion } from "framer-motion";
import { BookmarkCard } from "./BookmarkCard";
import type { BookmarkWithPost, CommentTextState } from "../types";
import type { User } from "@shared/schema";

type BookmarksListProps = {
  bookmarks: BookmarkWithPost[];
  currentUser: User | null;
  likedPosts: Set<string>;
  repostedPosts: Set<string>;
  commentText: CommentTextState;
  onCommentTextChange: (postId: string, text: string) => void;
  onLike: (postId: string) => void;
  onRepost: (postId: string) => void;
  onUnbookmark: (postId: string) => void;
  onComment: (postId: string, content: string) => void;
  isUnbookmarking: boolean;
  isLiking: boolean;
  isReposting: boolean;
  isCommenting: boolean;
};

export function BookmarksList({
  bookmarks,
  currentUser,
  likedPosts,
  repostedPosts,
  commentText,
  onCommentTextChange,
  onLike,
  onRepost,
  onUnbookmark,
  onComment,
  isUnbookmarking,
  isLiking,
  isReposting,
  isCommenting,
}: BookmarksListProps) {
  return (
    <motion.div 
      className="divide-y"
      initial="hidden"
      animate="visible"
      variants={{
        visible: {
          transition: {
            staggerChildren: 0.05
          }
        }
      }}
    >
      {bookmarks.map((bookmark) => (
        <BookmarkCard
          key={bookmark.id}
          bookmark={bookmark}
          currentUser={currentUser}
          isLiked={likedPosts.has(bookmark.post.id)}
          isReposted={repostedPosts.has(bookmark.post.id)}
          commentText={commentText}
          onCommentTextChange={onCommentTextChange}
          onLike={onLike}
          onRepost={onRepost}
          onUnbookmark={onUnbookmark}
          onComment={onComment}
          isUnbookmarking={isUnbookmarking}
          isLiking={isLiking}
          isReposting={isReposting}
          isCommenting={isCommenting}
        />
      ))}
    </motion.div>
  );
}
