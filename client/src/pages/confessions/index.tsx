import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { AnimatePresence } from "framer-motion";
import {
  ConfessionsHeader,
  CategoryTabs,
  TrendingSection,
  ConfessionCard,
  ConfessionSkeleton,
  EmptyState,
  Pagination,
  CreateConfessionDialog,
  CommentsSheet,
  ReportDialog,
} from "./components";
import {
  useConfessions,
  useTrendingConfessions,
  useConfessionActions,
} from "./hooks";

export default function ConfessionsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [showCommentSheet, setShowCommentSheet] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [selectedConfessionId, setSelectedConfessionId] = useState<string | null>(null);

  const { data: confessionsData, isLoading } = useConfessions(selectedCategory, page);
  const { data: trendingData } = useTrendingConfessions();
  const { handleVote, handleDelete, handleReact, handleMeToo } = useConfessionActions(selectedCategory, page);

  const handleComment = useCallback((id: string) => {
    if (!user) {
      toast({ title: "Login Required", description: "Please login to add comments", variant: "destructive" });
      return;
    }
    setSelectedConfessionId(id);
    setShowCommentSheet(true);
  }, [user, toast]);

  const handleReport = useCallback((id: string) => {
    setSelectedConfessionId(id);
    setShowReportDialog(true);
  }, []);

  const handleCreateClick = useCallback(() => {
    if (!user) {
      toast({ title: "Login Required", description: "Please login to post a confession", variant: "destructive" });
      return;
    }
    setShowNewDialog(true);
  }, [user, toast]);

  const handleDialogOpenChange = useCallback((open: boolean) => {
    if (!open || user) {
      setShowNewDialog(open);
    }
  }, [user]);

  useEffect(() => {
    setPage(1);
  }, [selectedCategory]);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-4">
        <ConfessionsHeader onCreateClick={handleCreateClick} />

        <CategoryTabs 
          selectedCategory={selectedCategory} 
          onCategoryChange={setSelectedCategory} 
        />

        {selectedCategory === "all" && <TrendingSection trending={trendingData || []} />}

        <div className="space-y-3">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => <ConfessionSkeleton key={i} />)
          ) : confessionsData?.confessions && confessionsData.confessions.length > 0 ? (
            <AnimatePresence>
              {confessionsData.confessions.map((confession) => (
                <ConfessionCard
                  key={confession.id}
                  confession={confession}
                  onVote={handleVote}
                  onComment={handleComment}
                  onDelete={handleDelete}
                  onReport={handleReport}
                  onReact={handleReact}
                  onMeToo={handleMeToo}
                  currentUserId={user?.id}
                />
              ))}
            </AnimatePresence>
          ) : (
            <EmptyState onCreateClick={handleCreateClick} />
          )}
        </div>

        {confessionsData && (
          <Pagination
            page={page}
            total={confessionsData.total}
            pageSize={20}
            onPageChange={setPage}
          />
        )}

        <CreateConfessionDialog 
          open={showNewDialog} 
          onOpenChange={handleDialogOpenChange} 
        />

        <CommentsSheet
          open={showCommentSheet}
          onOpenChange={(open) => {
            setShowCommentSheet(open);
            if (!open) setSelectedConfessionId(null);
          }}
          confessionId={selectedConfessionId}
        />

        <ReportDialog
          open={showReportDialog}
          onOpenChange={(open) => {
            setShowReportDialog(open);
            if (!open) setSelectedConfessionId(null);
          }}
          confessionId={selectedConfessionId}
        />
      </div>
    </div>
  );
}
