import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Lock, Unlock, Eye, Coins } from "lucide-react";
import type { Chapter } from "../types";

interface ChapterListProps {
  chapters: Chapter[];
  novelId: string;
  currentChapterId?: string | null;
}

export function ChapterList({ chapters, novelId, currentChapterId }: ChapterListProps) {
  if (!chapters.length) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No chapters available yet</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[400px]">
      <div className="space-y-1">
        {chapters.map(chapter => (
          <ChapterItem
            key={chapter.id}
            chapter={chapter}
            novelId={novelId}
            isCurrent={chapter.id === currentChapterId}
          />
        ))}
      </div>
    </ScrollArea>
  );
}

interface ChapterItemProps {
  chapter: Chapter;
  novelId: string;
  isCurrent?: boolean;
}

function ChapterItem({ chapter, novelId, isCurrent }: ChapterItemProps) {
  const isAccessible = !chapter.isLocked || chapter.isUnlocked;

  return (
    <Link href={`/library/read/${chapter.id}`}>
      <div
        className={`flex items-center gap-3 p-3 rounded-lg transition-colors cursor-pointer hover-elevate ${
          isCurrent ? "bg-primary/10" : ""
        }`}
        data-testid={`chapter-item-${chapter.id}`}
      >
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
          {isAccessible ? (
            <span className="text-sm font-medium">{chapter.chapterNumber}</span>
          ) : (
            <Lock className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-medium text-sm line-clamp-1">
              Chapter {chapter.chapterNumber}: {chapter.title}
            </h4>
            {isCurrent && (
              <Badge variant="secondary" className="text-xs">
                Current
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
            {chapter.wordCount > 0 && (
              <span>{formatWordCount(chapter.wordCount)} words</span>
            )}
            {chapter.viewsCount > 0 && (
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {chapter.viewsCount}
              </span>
            )}
          </div>
        </div>

        <div className="flex-shrink-0">
          {chapter.isLocked && !chapter.isUnlocked ? (
            <Badge variant="outline" className="gap-1">
              <Coins className="h-3 w-3" />
              {chapter.unlockPrice}
            </Badge>
          ) : (
            <Unlock className="h-4 w-4 text-emerald-500" />
          )}
        </div>
      </div>
    </Link>
  );
}

function formatWordCount(count: number): string {
  if (count >= 1000) {
    return (count / 1000).toFixed(1) + "k";
  }
  return count.toString();
}

export function ChapterListSkeleton() {
  return (
    <div className="space-y-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3">
          <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
            <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
