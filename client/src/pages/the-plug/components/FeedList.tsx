import { Skeleton } from "@/components/ui/skeleton";
import { SponsoredAdCard } from "@/components/features/SponsoredAdCard";
import { motion } from "framer-motion";
import { Zap, BookmarkCheck } from "lucide-react";
import type { User } from "@shared/schema";
import type { PostWithAuthor, Comment, FeedTab, SponsoredAd } from "../types";
import type { ReactionType } from "../constants";
import { FeedItem } from "./FeedItem";

interface FeedListProps {
  posts: PostWithAuthor[] | undefined;
  isLoading: boolean;
  sponsoredAds: SponsoredAd[];
  activeTab: FeedTab;
  user: User | null | undefined;
  comments: Comment[] | undefined;
  expandedComments: string | null;
  setExpandedComments: (id: string | null) => void;
  commentText: Record<string, string>;
  setCommentText: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  isPostLiked: (post: PostWithAuthor) => boolean | undefined;
  isPostReposted: (post: PostWithAuthor) => boolean | undefined;
  isPostBookmarked: (post: PostWithAuthor) => boolean | undefined;
  isUserFollowed: (authorId: string, post: PostWithAuthor) => boolean | undefined;
  getPostReaction: (post: PostWithAuthor) => ReactionType | undefined;
  onLike: (postId: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onShare: (post: PostWithAuthor) => void;
  onComment: (postId: string, content: string) => void;
  onDelete: (postId: string) => void;
  onFollow: (userId: string, isFollowing: boolean) => void;
  onReact: (postId: string, reactionType: ReactionType) => void;
  onVotePoll: (postId: string, optionId: string) => void;
  trackPostView: (postId: string) => void;
  viewedPostsRef: React.MutableRefObject<Set<string>>;
  repostMutationPending?: boolean;
  bookmarkMutationPending?: boolean;
  commentMutationPending?: boolean;
  followMutationPending?: boolean;
}

function LoadingSkeleton() {
  return (
    <div className="divide-y divide-border">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="px-4 py-3">
          <div className="flex gap-3">
            <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-20" />
              </div>
              <Skeleton className="h-16 w-full" />
              <div className="flex gap-8 pt-2">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-8" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ activeTab }: { activeTab: FeedTab }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="py-16 text-center px-4"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4"
      >
        {activeTab === "bookmarks" ? (
          <BookmarkCheck className="h-8 w-8 text-primary" />
        ) : (
          <Zap className="h-8 w-8 text-primary" />
        )}
      </motion.div>
      <h3 className="text-lg font-semibold mb-2">
        {activeTab === "bookmarks"
          ? "No saved posts yet"
          : activeTab === "following"
          ? "No posts from people you follow"
          : "No posts yet"}
      </h3>
      <p className="text-sm text-muted-foreground max-w-xs mx-auto">
        {activeTab === "bookmarks"
          ? "Save posts by tapping the bookmark icon to view them here later"
          : activeTab === "following"
          ? "Follow more people to see their posts here"
          : "Be the first to share what's happening on campus!"}
      </p>
    </motion.div>
  );
}

export function FeedList({
  posts,
  isLoading,
  sponsoredAds,
  activeTab,
  user,
  comments,
  expandedComments,
  setExpandedComments,
  commentText,
  setCommentText,
  isPostLiked,
  isPostReposted,
  isPostBookmarked,
  isUserFollowed,
  getPostReaction,
  onLike,
  onRepost,
  onBookmark,
  onShare,
  onComment,
  onDelete,
  onFollow,
  onReact,
  onVotePoll,
  trackPostView,
  viewedPostsRef,
  repostMutationPending,
  bookmarkMutationPending,
  commentMutationPending,
  followMutationPending,
}: FeedListProps) {
  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (!posts || posts.length === 0) {
    return <EmptyState activeTab={activeTab} />;
  }

  return (
    <motion.div
      className="divide-y divide-border"
      initial="hidden"
      animate="visible"
      variants={{
        visible: {
          transition: {
            staggerChildren: 0.03
          }
        }
      }}
    >
      {posts.map((post, index) => {
        const adIndex = Math.floor(index / 5);
        const showAd = index > 0 && index % 5 === 0 && sponsoredAds[adIndex - 1];

        return (
          <div key={post.id}>
            {showAd && (
              <SponsoredAdCard
                key={`ad-${sponsoredAds[adIndex - 1].id}`}
                ad={sponsoredAds[adIndex - 1]}
                variant="plug"
              />
            )}
            <FeedItem
              post={post}
              user={user}
              comments={expandedComments === post.id ? comments : undefined}
              expandedComments={expandedComments}
              setExpandedComments={setExpandedComments}
              commentText={commentText}
              setCommentText={setCommentText}
              isPostLiked={isPostLiked}
              isPostReposted={isPostReposted}
              isPostBookmarked={isPostBookmarked}
              isUserFollowed={isUserFollowed}
              getPostReaction={getPostReaction}
              onLike={onLike}
              onRepost={onRepost}
              onBookmark={onBookmark}
              onShare={onShare}
              onComment={onComment}
              onDelete={onDelete}
              onFollow={onFollow}
              onReact={onReact}
              onVotePoll={onVotePoll}
              trackPostView={trackPostView}
              viewedPostsRef={viewedPostsRef}
              repostMutationPending={repostMutationPending}
              bookmarkMutationPending={bookmarkMutationPending}
              commentMutationPending={commentMutationPending}
              followMutationPending={followMutationPending}
            />
          </div>
        );
      })}
    </motion.div>
  );
}
