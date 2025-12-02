import { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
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
  Heart,
  Bookmark,
  Share2,
  ChevronLeft,
  Eye,
  Clock,
  FileText,
  Star,
  Play,
  MessageSquare,
} from "lucide-react";
import { ShareToFeedButton } from "@/components/features/ShareToFeed";
import {
  useNovel,
  useNovelChapters,
  useNovelRatings,
  useSimilarNovels,
  useToggleBookmark,
  useToggleLike,
  useRateNovel,
} from "./hooks";
import {
  ChapterList,
  ChapterListSkeleton,
  RatingStars,
  NovelCard,
  NovelCardSkeleton,
} from "./components";
import { useToast } from "@/hooks/use-toast";

export default function NovelDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [ratingDialogOpen, setRatingDialogOpen] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [userReview, setUserReview] = useState("");

  const { data: novel, isLoading: novelLoading } = useNovel(id);
  const { data: chapters, isLoading: chaptersLoading } = useNovelChapters(id);
  const { data: ratings } = useNovelRatings(id);
  const { data: similar } = useSimilarNovels(id);

  const toggleBookmark = useToggleBookmark();
  const toggleLike = useToggleLike();
  const rateNovel = useRateNovel();

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: novel?.title,
          text: novel?.description || "",
          url,
        });
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied to clipboard" });
    }
  };

  const handleStartReading = () => {
    if (!chapters?.length) return;

    if (novel?.readingProgress?.currentChapterId) {
      setLocation(`/library/read/${novel.readingProgress.currentChapterId}`);
    } else {
      setLocation(`/library/read/${chapters[0].id}`);
    }
  };

  const handleSubmitRating = () => {
    if (!userRating) {
      toast({ title: "Please select a rating", variant: "destructive" });
      return;
    }

    rateNovel.mutate({
      novelId: id,
      rating: userRating,
      review: userReview || undefined,
    });
    setRatingDialogOpen(false);
  };

  const handleBookmark = () => {
    if (!isAuthenticated) {
      toast({ title: "Please log in to bookmark", variant: "destructive" });
      return;
    }
    toggleBookmark.mutate(id);
  };

  const handleLike = () => {
    if (!isAuthenticated) {
      toast({ title: "Please log in to like", variant: "destructive" });
      return;
    }
    toggleLike.mutate(id);
  };

  if (novelLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-4xl mx-auto px-4 py-6">
          <div className="animate-pulse space-y-6">
            <div className="h-8 w-32 bg-muted rounded" />
            <div className="flex flex-col md:flex-row gap-6">
              <div className="w-full md:w-64 aspect-[2/3] bg-muted rounded-xl" />
              <div className="flex-1 space-y-4">
                <div className="h-8 bg-muted rounded w-3/4" />
                <div className="h-4 bg-muted rounded w-1/2" />
                <div className="h-20 bg-muted rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!novel) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <h2 className="text-lg font-semibold mb-2">Novel not found</h2>
            <Link href="/library">
              <Button>Back to Library</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusColors = {
    ongoing: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    completed: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    hiatus: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    draft: "bg-muted text-muted-foreground",
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto px-4 py-6">
        <Link href="/library">
          <Button variant="ghost" className="mb-4 gap-2" data-testid="button-back">
            <ChevronLeft className="h-4 w-4" />
            Back to Library
          </Button>
        </Link>

        <div className="flex flex-col md:flex-row gap-6 mb-6">
          <div className="w-full md:w-64 flex-shrink-0">
            <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-muted">
              {novel.coverUrl ? (
                <img
                  src={novel.coverUrl}
                  alt={novel.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <BookOpen className="h-16 w-16 text-muted-foreground" />
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-4">
              <Button
                variant={novel.isBookmarked ? "default" : "outline"}
                className="flex-1 gap-2"
                onClick={handleBookmark}
                disabled={toggleBookmark.isPending}
                data-testid="button-bookmark"
              >
                <Bookmark className={`h-4 w-4 ${novel.isBookmarked ? "fill-current" : ""}`} />
                {novel.isBookmarked ? "Saved" : "Save"}
              </Button>
              <Button
                variant={novel.isLiked ? "default" : "outline"}
                className="flex-1 gap-2"
                onClick={handleLike}
                disabled={toggleLike.isPending}
                data-testid="button-like"
              >
                <Heart className={`h-4 w-4 ${novel.isLiked ? "fill-current" : ""}`} />
                {formatNumber(novel.likesCount)}
              </Button>
              <Button variant="outline" size="icon" onClick={handleShare} data-testid="button-share">
                <Share2 className="h-4 w-4" />
              </Button>
              <ShareToFeedButton
                content={{
                  id: novel.id,
                  type: "novel",
                  title: novel.title,
                  description: novel.description || undefined,
                  imageUrl: novel.coverUrl || undefined,
                  authorName: novel.authorName || undefined,
                }}
                variant="outline"
                size="icon"
              />
            </div>
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge className={statusColors[novel.status]}>
                {novel.status}
              </Badge>
              {novel.isAdult && (
                <Badge variant="destructive">18+</Badge>
              )}
              {novel.isFree ? (
                <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  Free
                </Badge>
              ) : novel.price ? (
                <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  {novel.currency || "NGN"} {parseFloat(novel.price).toLocaleString()}
                </Badge>
              ) : null}
            </div>

            <h1 className="text-2xl font-bold mb-2" data-testid="text-novel-title">
              {novel.title}
            </h1>

            <div className="flex items-center gap-3 mb-4">
              <Avatar className="h-8 w-8">
                <AvatarImage src={novel.authorAvatar || undefined} />
                <AvatarFallback>{novel.authorName?.charAt(0)}</AvatarFallback>
              </Avatar>
              <span className="text-muted-foreground">by {novel.authorName}</span>
            </div>

            <div className="flex items-center gap-4 mb-4">
              <RatingStars
                rating={Number(novel.rating)}
                showValue
                ratingsCount={novel.ratingsCount}
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setRatingDialogOpen(true)}
                data-testid="button-rate"
              >
                <Star className="h-4 w-4 mr-1" />
                Rate
              </Button>
            </div>

            <div className="flex flex-wrap gap-4 mb-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <BookOpen className="h-4 w-4" />
                {novel.chaptersCount} chapters
              </div>
              <div className="flex items-center gap-1">
                <FileText className="h-4 w-4" />
                {formatNumber(novel.wordCount)} words
              </div>
              <div className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                {formatNumber(novel.viewsCount)} views
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {novel.language}
              </div>
            </div>

            {novel.genres && novel.genres.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {novel.genres.map(genre => (
                  <Link key={genre} href={`/library/browse?genre=${genre}`}>
                    <Badge variant="outline">{genre}</Badge>
                  </Link>
                ))}
              </div>
            )}

            {novel.description && (
              <p className="text-muted-foreground whitespace-pre-line line-clamp-4">
                {novel.description}
              </p>
            )}

            <Button
              size="lg"
              className="mt-6 w-full md:w-auto gap-2"
              onClick={handleStartReading}
              disabled={!chapters?.length}
              data-testid="button-start-reading"
            >
              <Play className="h-5 w-5" />
              {novel.readingProgress ? "Continue Reading" : "Start Reading"}
            </Button>
          </div>
        </div>

        <Tabs defaultValue="chapters" className="mb-8">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="chapters" data-testid="tab-chapters">
              Chapters ({novel.chaptersCount})
            </TabsTrigger>
            <TabsTrigger value="reviews" data-testid="tab-reviews">
              Reviews ({novel.ratingsCount})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="chapters" className="mt-4">
            <Card>
              <CardContent className="p-4">
                {chaptersLoading ? (
                  <ChapterListSkeleton />
                ) : (
                  <ChapterList
                    chapters={chapters || []}
                    novelId={id}
                    currentChapterId={novel.readingProgress?.currentChapterId}
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="mt-4">
            <Card>
              <CardContent className="p-4">
                {ratings && ratings.length > 0 ? (
                  <div className="space-y-4">
                    {ratings.map((rating) => (
                      <div key={rating.id} className="flex gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={rating.userAvatar || undefined} />
                          <AvatarFallback>{rating.userName?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{rating.userName}</span>
                            <RatingStars rating={rating.rating} size="sm" />
                          </div>
                          {rating.review && (
                            <p className="text-muted-foreground text-sm mt-1">
                              {rating.review}
                            </p>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {new Date(rating.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No reviews yet. Be the first to review!</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => setRatingDialogOpen(true)}
                    >
                      Write a Review
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {similar && similar.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold mb-4">Similar Novels</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {similar.map((novel) => (
                <NovelCard key={novel.id} novel={novel as any} />
              ))}
            </div>
          </section>
        )}
      </div>

      <Dialog open={ratingDialogOpen} onOpenChange={setRatingDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rate this novel</DialogTitle>
            <DialogDescription>
              Share your thoughts about "{novel.title}"
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="flex justify-center">
              <RatingStars
                rating={userRating}
                size="lg"
                interactive
                onRatingChange={setUserRating}
              />
            </div>

            <Textarea
              placeholder="Write your review (optional)..."
              value={userReview}
              onChange={(e) => setUserReview(e.target.value)}
              rows={4}
              data-testid="input-review"
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRatingDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmitRating}
              disabled={!userRating || rateNovel.isPending}
              data-testid="button-submit-rating"
            >
              {rateNovel.isPending ? "Submitting..." : "Submit Rating"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}
