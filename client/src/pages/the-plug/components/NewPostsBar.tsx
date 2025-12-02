import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NewPostsBarProps {
  count: number;
  onClick: () => void;
  isLoading?: boolean;
}

export function NewPostsBar({ count, onClick, isLoading }: NewPostsBarProps) {
  if (count <= 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -50, scale: 0.95 }}
        transition={{ 
          type: "spring", 
          stiffness: 400, 
          damping: 30,
          duration: 0.3 
        }}
        className="sticky top-0 z-50 px-4 py-2 bg-background/80 backdrop-blur-md border-b"
        data-testid="new-posts-bar"
      >
        <Button
          variant="default"
          size="sm"
          onClick={onClick}
          disabled={isLoading}
          className="w-full gap-2 bg-primary text-primary-foreground shadow-lg"
          data-testid="button-view-new-posts"
        >
          {isLoading ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span>Loading...</span>
            </>
          ) : (
            <>
              <ArrowUp className="h-4 w-4" />
              <span>
                View {count} new {count === 1 ? "post" : "posts"}
              </span>
            </>
          )}
        </Button>
      </motion.div>
    </AnimatePresence>
  );
}
