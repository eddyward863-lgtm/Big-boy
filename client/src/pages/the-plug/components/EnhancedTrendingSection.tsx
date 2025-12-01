import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { TrendingUp, Hash, Flame, ChevronRight, Users } from "lucide-react";
import { StoriesBar } from "../../stories";

interface TrendingTopic {
  id: string;
  hashtag: string;
  postCount: number;
  isHot: boolean;
  category?: string;
}

const STATIC_TRENDING_TOPICS: TrendingTopic[] = [
  { id: "1", hashtag: "EKSUGist", postCount: 1247, isHot: true, category: "Campus" },
  { id: "2", hashtag: "ExamPrep", postCount: 892, isHot: true, category: "Academic" },
  { id: "3", hashtag: "CampusLife", postCount: 743, isHot: false, category: "Campus" },
  { id: "4", hashtag: "StudyGroup", postCount: 521, isHot: false, category: "Academic" },
  { id: "5", hashtag: "HostelVibes", postCount: 489, isHot: false, category: "Campus" },
  { id: "6", hashtag: "EKSU2024", postCount: 412, isHot: true, category: "Campus" },
  { id: "7", hashtag: "NigerianStudents", postCount: 367, isHot: false, category: "General" },
  { id: "8", hashtag: "MarketDeals", postCount: 298, isHot: false, category: "Marketplace" },
];

function formatCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return count.toString();
}

export function EnhancedTrendingSection() {
  const [showFullTrending, setShowFullTrending] = useState(false);

  const { data: trendingTopics = STATIC_TRENDING_TOPICS, isLoading } = useQuery<TrendingTopic[]>({
    queryKey: ["/api/social/trending-topics"],
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const displayedTopics = showFullTrending ? trendingTopics : trendingTopics.slice(0, 4);
  const hotTopics = trendingTopics.filter(t => t.isHot).slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 }}
      className="border-b"
      data-testid="enhanced-trending-section"
    >
      <StoriesBar />
      
      <div className="px-4 py-3 bg-muted/30 border-t">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Trending Now</h3>
              <p className="text-xs text-muted-foreground">Hot topics on campus</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-primary text-xs"
            onClick={() => setShowFullTrending(!showFullTrending)}
            data-testid="button-toggle-trending"
          >
            {showFullTrending ? "Show less" : "See all"}
            <ChevronRight className={`h-3 w-3 ml-1 transition-transform ${showFullTrending ? "rotate-90" : ""}`} />
          </Button>
        </div>

        {hotTopics.length > 0 && (
          <ScrollArea className="w-full mb-3">
            <div className="flex gap-2" data-testid="hot-topics-bar">
              {hotTopics.map((topic) => (
                <Link 
                  key={topic.id} 
                  href={`/the-plug?hashtag=${topic.hashtag}`}
                >
                  <Badge 
                    variant="secondary" 
                    className="gap-1.5 px-3 py-1.5 cursor-pointer whitespace-nowrap"
                    data-testid={`hot-topic-${topic.id}`}
                  >
                    <Flame className="h-3 w-3 text-orange-500" />
                    <span>#{topic.hashtag}</span>
                    <span className="text-muted-foreground text-xs">
                      {formatCount(topic.postCount)}
                    </span>
                  </Badge>
                </Link>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        )}

        {isLoading ? (
          <div className="grid grid-cols-2 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-16 rounded-lg" />
            ))}
          </div>
        ) : (
          <motion.div 
            className="grid grid-cols-2 gap-2"
            layout
          >
            {displayedTopics.map((topic, index) => (
              <Link 
                key={topic.id} 
                href={`/the-plug?hashtag=${topic.hashtag}`}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer group"
                  data-testid={`trending-topic-${topic.id}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <Hash className="h-3 w-3 text-primary" />
                        <span className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                          {topic.hashtag}
                        </span>
                        {topic.isHot && (
                          <Flame className="h-3 w-3 text-orange-500" />
                        )}
                      </div>
                      <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                        <Users className="h-3 w-3" />
                        <span>{formatCount(topic.postCount)} posts</span>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0.5">
                      {topic.category}
                    </Badge>
                  </div>
                </motion.div>
              </Link>
            ))}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
