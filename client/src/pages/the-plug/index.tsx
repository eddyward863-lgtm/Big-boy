import { X, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  SearchHeader,
  EnhancedTrendingSection,
  CategoryTabs,
  FeedList,
  CreatePostButton,
  ShareDialog,
  NewPostsBar,
} from "./components";
import { usePlugFeed } from "./hooks";

export default function ThePlugPage() {
  const {
    user,
    activeTab,
    handleTabChange,
    posts,
    isLoading,
    sponsoredAds,
    comments,
    expandedComments,
    setExpandedComments,
    commentText,
    setCommentText,
    newPostContent,
    setNewPostContent,
    mediaPreviews,
    showComposeModal,
    setShowComposeModal,
    shareDialogOpen,
    setShareDialogOpen,
    sharePost,
    drafts,
    showDrafts,
    setShowDrafts,
    showPollCreator,
    setShowPollCreator,
    pollOptions,
    pollDuration,
    setPollDuration,
    addPollOption,
    removePollOption,
    updatePollOption,
    resetPoll,
    handleReactToPost,
    handleVotePoll,
    getPostReaction,
    replyRestriction,
    setReplyRestriction,
    fileInputRef,
    viewedPostsRef,
    createPostMutation,
    likeMutation,
    repostMutation,
    commentMutation,
    followMutation,
    bookmarkMutation,
    handleMediaUpload,
    removeMedia,
    handleCreatePost,
    handleSaveDraft,
    handleLoadDraft,
    handleDeleteDraft,
    handleShare,
    copyPostLink,
    isPostLiked,
    isPostReposted,
    isPostBookmarked,
    trackPostView,
    isUserFollowed,
    charCount,
    isOverLimit,
    charCountColor,
    deletePostMutation,
    hashtagFilter,
    clearHashtagFilter,
    newPostsCount,
    isLoadingNewPosts,
    loadNewPosts,
  } = usePlugFeed();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-0 sm:px-4 max-w-xl">
        <SearchHeader />
        <EnhancedTrendingSection />
        
        {hashtagFilter ? (
          <div className="px-4 py-3 bg-card border-b flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Hash className="h-5 w-5 text-primary" />
              <span className="font-semibold text-lg">#{hashtagFilter}</span>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={clearHashtagFilter}
              data-testid="button-clear-hashtag-filter"
            >
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          </div>
        ) : (
          <CategoryTabs activeTab={activeTab} onTabChange={handleTabChange} />
        )}

        <NewPostsBar
          count={newPostsCount}
          onClick={loadNewPosts}
          isLoading={isLoadingNewPosts}
        />

        <FeedList
          posts={posts}
          isLoading={isLoading}
          sponsoredAds={sponsoredAds}
          activeTab={activeTab}
          user={user}
          comments={comments}
          expandedComments={expandedComments}
          setExpandedComments={setExpandedComments}
          commentText={commentText}
          setCommentText={setCommentText}
          isPostLiked={isPostLiked}
          isPostReposted={isPostReposted}
          isPostBookmarked={isPostBookmarked}
          isUserFollowed={isUserFollowed}
          getPostReaction={getPostReaction}
          onLike={(postId) => likeMutation.mutate(postId)}
          onRepost={(postId) => repostMutation.mutate(postId)}
          onBookmark={(postId) => bookmarkMutation.mutate(postId)}
          onShare={handleShare}
          onComment={(postId, content) => commentMutation.mutate({ postId, content })}
          onDelete={(postId) => deletePostMutation.mutate(postId)}
          onFollow={(userId, isFollowing) => followMutation.mutate({ userId, isCurrentlyFollowing: isFollowing })}
          onReact={handleReactToPost}
          onVotePoll={handleVotePoll}
          trackPostView={trackPostView}
          viewedPostsRef={viewedPostsRef}
          repostMutationPending={repostMutation.isPending}
          bookmarkMutationPending={bookmarkMutation.isPending}
          commentMutationPending={commentMutation.isPending}
          followMutationPending={followMutation.isPending}
        />

        <div className="h-24 md:h-8" />
      </div>

      <CreatePostButton
        user={user}
        showComposeModal={showComposeModal}
        setShowComposeModal={setShowComposeModal}
        newPostContent={newPostContent}
        setNewPostContent={setNewPostContent}
        mediaPreviews={mediaPreviews}
        drafts={drafts}
        showDrafts={showDrafts}
        setShowDrafts={setShowDrafts}
        showPollCreator={showPollCreator}
        setShowPollCreator={setShowPollCreator}
        pollOptions={pollOptions}
        pollDuration={pollDuration}
        setPollDuration={setPollDuration}
        addPollOption={addPollOption}
        removePollOption={removePollOption}
        updatePollOption={updatePollOption}
        resetPoll={resetPoll}
        replyRestriction={replyRestriction}
        setReplyRestriction={setReplyRestriction}
        fileInputRef={fileInputRef}
        charCount={charCount}
        isOverLimit={isOverLimit}
        charCountColor={charCountColor}
        onCreatePost={handleCreatePost}
        onSaveDraft={handleSaveDraft}
        onLoadDraft={handleLoadDraft}
        onDeleteDraft={handleDeleteDraft}
        onMediaUpload={handleMediaUpload}
        removeMedia={removeMedia}
        createPostPending={createPostMutation.isPending}
      />

      <ShareDialog
        open={shareDialogOpen}
        onOpenChange={setShareDialogOpen}
        sharePost={sharePost}
        onCopyLink={copyPostLink}
      />
    </div>
  );
}
