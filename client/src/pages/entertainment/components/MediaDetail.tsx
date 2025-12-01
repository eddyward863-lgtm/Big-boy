import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Play,
  Heart,
  Share2,
  Download,
  Star,
  Clock,
  Calendar,
  Film,
  Send,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { MediaWithDetails, EpisodeWithLinks, MediaCommentWithAuthor } from "../types";

interface MediaDetailProps {
  media: MediaWithDetails;
  episodes?: EpisodeWithLinks[];
  comments?: MediaCommentWithAuthor[];
  isEpisodesLoading?: boolean;
  isCommentsLoading?: boolean;
  onLike: () => void;
  onFavorite: () => void;
  onComment: (content: string) => void;
  isCommentPending?: boolean;
}

export function MediaDetail({
  media,
  episodes,
  comments,
  isEpisodesLoading,
  isCommentsLoading,
  onLike,
  onFavorite,
  onComment,
  isCommentPending,
}: MediaDetailProps) {
  const [commentText, setCommentText] = useState("");
  const [expandedSeasons, setExpandedSeasons] = useState<Set<number>>(new Set([1]));

  const handleSubmitComment = () => {
    if (commentText.trim()) {
      onComment(commentText);
      setCommentText("");
    }
  };

  const seasonedEpisodes = episodes?.reduce((acc, ep) => {
    const season = ep.seasonNumber || 1;
    if (!acc[season]) acc[season] = [];
    acc[season].push(ep);
    return acc;
  }, {} as Record<number, EpisodeWithLinks[]>);

  const toggleSeason = (season: number) => {
    setExpandedSeasons((prev) => {
      const next = new Set(prev);
      if (next.has(season)) next.delete(season);
      else next.add(season);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="relative w-full h-[300px] md:h-[400px] rounded-xl overflow-hidden">
        <img
          src={media.bannerUrl || media.coverUrl || undefined}
          alt={media.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="hidden md:block w-32 h-48 rounded-lg overflow-hidden shadow-xl flex-shrink-0 -mb-12">
              {media.coverUrl ? (
                <img src={media.coverUrl} alt={media.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <Film className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
            </div>
            
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge>{media.type.charAt(0).toUpperCase() + media.type.slice(1)}</Badge>
                {media.quality && <Badge variant="secondary">{media.quality}</Badge>}
                {media.rating && Number(media.rating) > 0 && (
                  <Badge variant="outline" className="gap-1">
                    <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                    {Number(media.rating).toFixed(1)}
                  </Badge>
                )}
              </div>
              
              <h1 className="text-2xl md:text-4xl font-bold" data-testid="text-media-title">{media.title}</h1>
              
              <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
                {media.releaseYear && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {media.releaseYear}
                  </span>
                )}
                {media.duration && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {media.duration} min
                  </span>
                )}
                {media.language && <span>{media.language}</span>}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <Button className="gap-2" data-testid="button-play-media">
          <Play className="h-4 w-4 fill-current" />
          Watch Now
        </Button>
        <Button variant="outline" className="gap-2" onClick={onFavorite} data-testid="button-favorite-media">
          <Heart className={`h-4 w-4 ${media.isFavorited ? "fill-red-500 text-red-500" : ""}`} />
          {media.isFavorited ? "Saved" : "Save"}
        </Button>
        <Button variant="outline" className="gap-2" onClick={onLike} data-testid="button-like-media">
          <Heart className={`h-4 w-4 ${media.isLiked ? "fill-current text-primary" : ""}`} />
          {media.likesCount || 0}
        </Button>
        <Button variant="ghost" size="icon" data-testid="button-share-media">
          <Share2 className="h-4 w-4" />
        </Button>
      </div>

      {media.genres && media.genres.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          {media.genres.map((genre) => (
            <Badge key={genre} variant="outline">{genre}</Badge>
          ))}
        </div>
      )}

      {media.description && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Synopsis</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed" data-testid="text-media-description">
              {media.description}
            </p>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue={media.type === "movie" ? "downloads" : "episodes"} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          {(media.type === "series" || media.type === "anime") && (
            <TabsTrigger value="episodes" data-testid="tab-episodes">
              Episodes {episodes?.length ? `(${episodes.length})` : ""}
            </TabsTrigger>
          )}
          <TabsTrigger value="downloads" data-testid="tab-downloads">Downloads</TabsTrigger>
          <TabsTrigger value="comments" data-testid="tab-comments">
            Comments ({media.commentsCount || 0})
          </TabsTrigger>
          {(media.type === "movie" || media.type === "documentary") && (
            <TabsTrigger value="related" data-testid="tab-related">Related</TabsTrigger>
          )}
        </TabsList>

        {(media.type === "series" || media.type === "anime") && (
          <TabsContent value="episodes" className="mt-4 space-y-4">
            {isEpisodesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : seasonedEpisodes && Object.keys(seasonedEpisodes).length > 0 ? (
              Object.entries(seasonedEpisodes).map(([season, eps]) => (
                <Card key={season}>
                  <button
                    onClick={() => toggleSeason(Number(season))}
                    className="w-full flex items-center justify-between p-4 hover:bg-accent/50 transition-colors"
                  >
                    <span className="font-semibold">Season {season}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">{eps.length} episodes</span>
                      {expandedSeasons.has(Number(season)) ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </div>
                  </button>
                  {expandedSeasons.has(Number(season)) && (
                    <CardContent className="pt-0 space-y-2">
                      {eps.sort((a, b) => a.episodeNumber - b.episodeNumber).map((ep) => (
                        <div key={ep.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors">
                          <div className="w-24 h-14 rounded-md overflow-hidden bg-muted flex-shrink-0">
                            {ep.thumbnailUrl ? (
                              <img src={ep.thumbnailUrl} alt={ep.title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Play className="h-4 w-4 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm">Ep {ep.episodeNumber}: {ep.title}</p>
                            {ep.duration && <p className="text-xs text-muted-foreground">{ep.duration} min</p>}
                          </div>
                          <Button size="sm" className="gap-1" data-testid={`button-play-ep-${ep.id}`}>
                            <Play className="h-3 w-3" />
                            Play
                          </Button>
                        </div>
                      ))}
                    </CardContent>
                  )}
                </Card>
              ))
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                No episodes available yet
              </div>
            )}
          </TabsContent>
        )}

        <TabsContent value="downloads" className="mt-4">
          <Card>
            <CardContent className="pt-6 space-y-4">
              {[
                { quality: "1080p", size: "2.1 GB", format: "MKV" },
                { quality: "720p", size: "900 MB", format: "MP4" },
                { quality: "480p", size: "400 MB", format: "MP4" },
              ].map((link) => (
                <div key={link.quality} className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary">{link.quality}</Badge>
                    <span className="text-sm">{link.format}</span>
                    <span className="text-xs text-muted-foreground">{link.size}</span>
                  </div>
                  <Button size="sm" className="gap-1" data-testid={`button-download-${link.quality}`}>
                    <Download className="h-3 w-3" />
                    Download
                  </Button>
                </div>
              ))}
              <p className="text-xs text-muted-foreground text-center pt-2">
                Downloads are for personal use only. Please support the creators.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comments" className="mt-4 space-y-4">
          <Card>
            <CardContent className="pt-4">
              <div className="flex gap-3">
                <Avatar className="h-10 w-10 flex-shrink-0">
                  <AvatarFallback>U</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                  <Textarea
                    placeholder="Share your thoughts..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="resize-none"
                    data-testid="input-comment"
                  />
                  <div className="flex justify-end">
                    <Button
                      onClick={handleSubmitComment}
                      disabled={!commentText.trim() || isCommentPending}
                      className="gap-1"
                      data-testid="button-submit-comment"
                    >
                      <Send className="h-4 w-4" />
                      Post
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {isCommentsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : comments && comments.length > 0 ? (
            <div className="space-y-4">
              {comments.map((comment) => (
                <Card key={comment.id}>
                  <CardContent className="pt-4">
                    <div className="flex gap-3">
                      <Avatar className="h-10 w-10 flex-shrink-0">
                        <AvatarImage src={comment.author.profileImageUrl || undefined} />
                        <AvatarFallback>
                          {comment.author.firstName?.[0]}{comment.author.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">
                            {comment.author.firstName} {comment.author.lastName}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(comment.createdAt!), { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-sm mt-1">{comment.content}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No comments yet. Be the first to share your thoughts!
            </div>
          )}
        </TabsContent>

        <TabsContent value="related" className="mt-4">
          <div className="text-center py-12 text-muted-foreground">
            Related content coming soon
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
