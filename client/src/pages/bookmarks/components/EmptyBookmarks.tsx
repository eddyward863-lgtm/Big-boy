import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Bookmark } from "lucide-react";

export function EmptyBookmarks() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="py-16 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4"
      >
        <Bookmark className="h-8 w-8 text-primary" />
      </motion.div>
      <h3 className="text-lg font-semibold mb-2">No saved posts yet</h3>
      <p className="text-sm text-muted-foreground max-w-xs mx-auto mb-4">
        When you bookmark posts, they'll show up here for easy access later.
      </p>
      <Link href="/the-plug">
        <Button data-testid="button-browse-plug">
          Browse The Plug
        </Button>
      </Link>
    </motion.div>
  );
}
