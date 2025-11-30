import { motion } from "framer-motion";
import { Zap, Sparkles } from "lucide-react";

export function SearchHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-between px-4 py-4"
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Zap className="h-5 w-5 text-primary" />
          </div>
          <Sparkles className="h-3 w-3 text-primary absolute -top-1 -right-1" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">The Plug</h1>
          <p className="text-xs text-muted-foreground">Campus Social Feed</p>
        </div>
      </div>
    </motion.div>
  );
}
