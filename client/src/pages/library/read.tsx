import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Home,
  List,
  Lock,
  Coins,
  X,
} from "lucide-react";
import { useChapter, useReaderSettings } from "./hooks";
import { ReaderToolbar, ProgressBar } from "./components";
import { THEME_OPTIONS } from "./constants";

export default function ReaderPage() {
  const { chapterId } = useParams<{ chapterId: string }>();
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const contentRef = useRef<HTMLDivElement>(null);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [showToolbar, setShowToolbar] = useState(true);
  const [unlockDialogOpen, setUnlockDialogOpen] = useState(false);
  const [chaptersListOpen, setChaptersListOpen] = useState(false);

  const { data: chapter, isLoading, error } = useChapter(chapterId);
  const { settings, updateSettings, resetSettings } = useReaderSettings();

  const themeConfig = THEME_OPTIONS.find(t => t.id === settings.theme) || THEME_OPTIONS[0];

  useEffect(() => {
    const handleScroll = () => {
      if (!contentRef.current) return;

      const element = contentRef.current;
      const scrollTop = window.scrollY - element.offsetTop;
      const scrollHeight = element.scrollHeight - window.innerHeight;
      const progress = Math.min(100, Math.max(0, (scrollTop / scrollHeight) * 100));
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setShowToolbar(false);
      } else {
        setShowToolbar(true);
      }

      lastScrollY = currentScrollY;

      clearTimeout(timeout);
      timeout = setTimeout(() => {
        setShowToolbar(true);
      }, 2000);
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(timeout);
    };
  }, []);

  const handlePrevChapter = useCallback(() => {
    if (chapter?.prevChapter) {
      setLocation(`/library/read/${chapter.prevChapter.id}`);
    }
  }, [chapter, setLocation]);

  const handleNextChapter = useCallback(() => {
    if (chapter?.nextChapter) {
      setLocation(`/library/read/${chapter.nextChapter.id}`);
    }
  }, [chapter, setLocation]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        handlePrevChapter();
      } else if (e.key === "ArrowRight") {
        handleNextChapter();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlePrevChapter, handleNextChapter]);

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: themeConfig.bg, color: themeConfig.text }}
      >
        <div className="text-center">
          <BookOpen className="h-12 w-12 mx-auto mb-4 animate-pulse" />
          <p>Loading chapter...</p>
        </div>
      </div>
    );
  }

  if (error || !chapter) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <h2 className="text-lg font-semibold mb-2">Chapter not found</h2>
            <Link href="/library">
              <Button>Back to Library</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!chapter.isUnlocked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <Lock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <CardTitle>Locked Chapter</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              This chapter requires {chapter.unlockPrice} tokens to unlock.
            </p>
            <div className="flex flex-col gap-2">
              <Button onClick={() => setUnlockDialogOpen(true)} className="gap-2" data-testid="button-unlock">
                <Coins className="h-4 w-4" />
                Unlock for {chapter.unlockPrice} Tokens
              </Button>
              <Link href={`/library/novel/${chapter.novelId}`}>
                <Button variant="outline" className="w-full">
                  Back to Novel
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Dialog open={unlockDialogOpen} onOpenChange={setUnlockDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Unlock Chapter</DialogTitle>
              <DialogDescription>
                Unlock "Chapter {chapter.chapterNumber}: {chapter.title}" for {chapter.unlockPrice} tokens?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setUnlockDialogOpen(false)}>
                Cancel
              </Button>
              <Button className="gap-2">
                <Coins className="h-4 w-4" />
                Confirm Unlock
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{ backgroundColor: themeConfig.bg, color: themeConfig.text }}
    >
      <div
        className={`fixed top-0 left-0 right-0 z-50 transition-transform duration-300 ${
          showToolbar ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <ProgressBar progress={scrollProgress} />
        <div
          className="flex items-center justify-between gap-2 px-4 py-2 border-b"
          style={{
            backgroundColor: themeConfig.bg,
            borderColor: settings.theme === "dark" ? "#333" : "#e5e5e5",
          }}
        >
          <div className="flex items-center gap-2">
            <Link href={`/library/novel/${chapter.novelId}`}>
              <Button variant="ghost" size="icon" data-testid="button-back-novel">
                <ChevronLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="hidden sm:block">
              <p className="text-sm font-medium line-clamp-1">{chapter.novelTitle}</p>
              <p className="text-xs opacity-70">
                Chapter {chapter.chapterNumber}: {chapter.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Link href="/library">
              <Button variant="ghost" size="icon" data-testid="button-home">
                <Home className="h-5 w-5" />
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setChaptersListOpen(true)}
              data-testid="button-chapters-list"
            >
              <List className="h-5 w-5" />
            </Button>
            <ReaderToolbar
              settings={settings}
              onSettingsChange={updateSettings}
              onReset={resetSettings}
            />
          </div>
        </div>
      </div>

      <div
        ref={contentRef}
        className="container max-w-3xl mx-auto px-4 py-20"
        style={{
          fontFamily: settings.fontFamily,
          fontSize: `${settings.fontSize}px`,
          lineHeight: settings.lineHeight,
        }}
      >
        <header className="text-center mb-8 pt-8">
          <Badge variant="outline" className="mb-2">
            Chapter {chapter.chapterNumber}
          </Badge>
          <h1 className="text-2xl font-bold" data-testid="text-chapter-title">
            {chapter.title}
          </h1>
          {chapter.wordCount > 0 && (
            <p className="text-sm opacity-70 mt-2">
              {chapter.wordCount.toLocaleString()} words
            </p>
          )}
        </header>

        <article
          className="prose prose-lg max-w-none"
          style={{ color: themeConfig.text }}
          dangerouslySetInnerHTML={{ __html: formatChapterContent(chapter.content || "") }}
          data-testid="chapter-content"
        />

        <footer className="mt-12 py-8 border-t" style={{ borderColor: settings.theme === "dark" ? "#333" : "#e5e5e5" }}>
          <div className="flex items-center justify-between gap-4">
            <Button
              variant="outline"
              onClick={handlePrevChapter}
              disabled={!chapter.prevChapter}
              className="flex-1 gap-2"
              data-testid="button-prev-chapter"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">
                {chapter.prevChapter
                  ? `Ch ${chapter.prevChapter.chapterNumber}`
                  : "No Previous"}
              </span>
              <span className="sm:hidden">Prev</span>
            </Button>

            <Link href={`/library/novel/${chapter.novelId}`}>
              <Button variant="ghost" size="icon">
                <List className="h-5 w-5" />
              </Button>
            </Link>

            <Button
              variant="outline"
              onClick={handleNextChapter}
              disabled={!chapter.nextChapter}
              className="flex-1 gap-2"
              data-testid="button-next-chapter"
            >
              <span className="hidden sm:inline">
                {chapter.nextChapter
                  ? `Ch ${chapter.nextChapter.chapterNumber}`
                  : "No Next"}
              </span>
              <span className="sm:hidden">Next</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {!chapter.nextChapter && (
            <div className="text-center mt-8">
              <p className="text-lg font-medium mb-2">End of available chapters</p>
              <p className="text-sm opacity-70 mb-4">
                Stay tuned for more updates!
              </p>
              <Link href={`/library/novel/${chapter.novelId}`}>
                <Button data-testid="button-back-to-novel">Back to Novel</Button>
              </Link>
            </div>
          )}
        </footer>
      </div>

      <Dialog open={chaptersListOpen} onOpenChange={setChaptersListOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle>Chapters</DialogTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setChaptersListOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>
          <div className="max-h-96 overflow-y-auto">
            <p className="text-sm text-muted-foreground text-center py-4">
              Chapter list will load from the novel page
            </p>
            <Link href={`/library/novel/${chapter.novelId}`}>
              <Button className="w-full">View All Chapters</Button>
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function formatChapterContent(content: string): string {
  return content
    .split("\n\n")
    .map(para => `<p class="mb-4">${para}</p>`)
    .join("");
}
