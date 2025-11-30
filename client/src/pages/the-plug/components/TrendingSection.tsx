import { motion } from "framer-motion";
import { StoriesBar } from "../../stories";

export function TrendingSection() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 }}
      className="border-b"
    >
      <StoriesBar />
    </motion.div>
  );
}
