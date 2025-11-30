import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Bookmark } from "lucide-react";

type BookmarksHeaderProps = {
  bookmarkCount: number;
};

export function BookmarksHeader({ bookmarkCount }: BookmarksHeaderProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 mb-6"
    >
      <Link href="/the-plug">
        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full" data-testid="button-back">
          <ArrowLeft className="h-5 w-5" />
        </Button>
      </Link>
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Bookmark className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Bookmarks</h1>
          <p className="text-xs text-muted-foreground">
            {bookmarkCount} saved posts
          </p>
        </div>
      </div>
    </motion.div>
  );
}
