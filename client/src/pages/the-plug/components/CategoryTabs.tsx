import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Compass, Users, BookmarkCheck } from "lucide-react";
import { motion } from "framer-motion";
import type { FeedTab } from "../types";

interface CategoryTabsProps {
  activeTab: FeedTab;
  onTabChange: (tab: string) => void;
}

export function CategoryTabs({ activeTab, onTabChange }: CategoryTabsProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 }}
    >
      <Tabs value={activeTab} onValueChange={onTabChange}>
        <TabsList className="w-full h-12 p-0 bg-transparent border-b rounded-none">
          <TabsTrigger
            value="for_you"
            className="flex-1 h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent transition-all"
            data-testid="tab-for-you"
          >
            <Compass className="h-4 w-4 mr-2" />
            <span className="font-semibold">For You</span>
          </TabsTrigger>
          <TabsTrigger
            value="following"
            className="flex-1 h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent transition-all"
            data-testid="tab-following"
          >
            <Users className="h-4 w-4 mr-2" />
            <span className="font-semibold">Following</span>
          </TabsTrigger>
          <TabsTrigger
            value="bookmarks"
            className="flex-1 h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent transition-all"
            data-testid="tab-bookmarks"
          >
            <BookmarkCheck className="h-4 w-4 mr-2" />
            <span className="font-semibold">Saved</span>
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </motion.div>
  );
}
