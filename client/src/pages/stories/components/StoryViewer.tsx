import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, 
  ChevronLeft,
  ChevronRight,
  Heart,
  Send,
  Eye,
  Trash2,
  Pause,
  Play,
  Volume2,
  VolumeX
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useStoryMutations } from "../hooks";
import { STORY_DURATION, REACTIONS, REACTION_ICONS } from "../constants";
import type { StoryWithAuthor } from "../types";

interface StoryViewerProps {
  stories: StoryWithAuthor[];
  initialStoryIndex?: number;
  onClose: () => void;
  currentUserId: string;
}

export function StoryViewer({
  stories,
  initialStoryIndex = 0,
  onClose,
  currentUserId,
}: StoryViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(initialStoryIndex);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [replyText, setReplyText] = useState("");
  const [showReactions, setShowReactions] = useState(false);
  const progressInterval = useRef<NodeJS.Timeout | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const { viewMutation, reactMutation, replyMutation, deleteMutation } = useStoryMutations();
  
  const currentStory = stories[currentIndex];
  const isOwnStory = currentStory?.authorId === currentUserId;
  
  const goToNext = useCallback(() => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onClose();
    }
  }, [currentIndex, stories.length, onClose]);
  
  const goToPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  }, [currentIndex]);
  
  const startProgress = useCallback(() => {
    if (progressInterval.current) {
      clearInterval(progressInterval.current);
    }
    
    setProgress(0);
    
    const duration = currentStory?.type === "video" && videoRef.current 
      ? (videoRef.current.duration || 15) * 1000 
      : STORY_DURATION;
    
    const interval = 50;
    const increment = (interval / duration) * 100;
    
    progressInterval.current = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval.current!);
          goToNext();
          return 0;
        }
        return prev + increment;
      });
    }, interval);
  }, [currentStory?.type, goToNext]);
  
  const pauseProgress = useCallback(() => {
    if (progressInterval.current) {
      clearInterval(progressInterval.current);
    }
  }, []);
  
  useEffect(() => {
    if (currentStory && !currentStory.hasViewed && currentStory.authorId !== currentUserId) {
      viewMutation.mutate(currentStory.id);
    }
  }, [currentStory?.id, currentStory?.hasViewed, currentStory?.authorId, currentUserId, viewMutation]);
  
  useEffect(() => {
    if (!isPaused) {
      startProgress();
    } else {
      pauseProgress();
    }
    
    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    };
  }, [currentIndex, isPaused, startProgress, pauseProgress]);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goToNext();
      if (e.key === "ArrowLeft") goToPrev();
      if (e.key === "Escape") onClose();
      if (e.key === " ") {
        e.preventDefault();
        setIsPaused(p => !p);
      }
    };
    
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToNext, goToPrev, onClose]);
  
  if (!currentStory) return null;
  
  const author = currentStory.author;
  const initials = author.firstName && author.lastName 
    ? `${author.firstName[0]}${author.lastName[0]}`.toUpperCase()
    : author.email.substring(0, 2).toUpperCase();
  
  const handleTap = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const isLeftSide = x < rect.width / 3;
    const isRightSide = x > (rect.width * 2) / 3;
    
    if (isLeftSide) {
      goToPrev();
    } else if (isRightSide) {
      goToNext();
    }
  };
  
  const handleReact = (reaction: string) => {
    reactMutation.mutate({ storyId: currentStory.id, reaction });
    setShowReactions(false);
  };
  
  const handleReply = () => {
    if (replyText.trim()) {
      replyMutation.mutate({ storyId: currentStory.id, content: replyText.trim() });
      setReplyText("");
    }
  };
  
  const handleDelete = () => {
    deleteMutation.mutate(currentStory.id, {
      onSuccess: () => {
        if (stories.length === 1) {
          onClose();
        } else if (currentIndex >= stories.length - 1) {
          setCurrentIndex(currentIndex - 1);
        }
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
      <div 
        className="relative w-full h-full max-w-[420px] max-h-[100vh] flex flex-col"
        onClick={handleTap}
        data-testid="story-viewer"
      >
        <div className="absolute top-0 left-0 right-0 z-10 p-2 flex gap-1">
          {stories.map((_, idx) => (
            <div key={idx} className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-white transition-all"
                style={{ 
                  width: idx < currentIndex ? "100%" : idx === currentIndex ? `${progress}%` : "0%" 
                }}
              />
            </div>
          ))}
        </div>
        
        <div className="absolute top-6 left-0 right-0 z-10 flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10 ring-2 ring-white/50">
              <AvatarImage src={author.profileImageUrl || undefined} />
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
            <div className="text-white">
              <p className="font-medium text-sm" data-testid="story-author-name">
                {author.firstName && author.lastName 
                  ? `${author.firstName} ${author.lastName}` 
                  : author.email}
              </p>
              <p className="text-xs text-white/70" data-testid="story-time">
                {currentStory.createdAt && formatDistanceToNow(new Date(currentStory.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant="ghost"
              className="text-white"
              onClick={(e) => {
                e.stopPropagation();
                setIsPaused(p => !p);
              }}
              data-testid="button-pause-story"
            >
              {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
            </Button>
            {currentStory.type === "video" && (
              <Button
                size="icon"
                variant="ghost"
                className="text-white"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMuted(m => !m);
                  if (videoRef.current) {
                    videoRef.current.muted = !isMuted;
                  }
                }}
                data-testid="button-mute-story"
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </Button>
            )}
            {isOwnStory && (
              <Button
                size="icon"
                variant="ghost"
                className="text-white"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete();
                }}
                data-testid="button-delete-story"
              >
                <Trash2 className="w-5 h-5" />
              </Button>
            )}
            <Button
              size="icon"
              variant="ghost"
              className="text-white"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              data-testid="button-close-story"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>
        
        <div className="flex-1 flex items-center justify-center">
          {currentStory.type === "text" ? (
            <div 
              className="w-full h-full flex items-center justify-center p-8"
              style={{ backgroundColor: currentStory.backgroundColor || "#16a34a" }}
            >
              <p 
                className="text-white text-2xl font-semibold text-center break-words"
                style={{ fontFamily: currentStory.fontStyle || "sans-serif" }}
                data-testid="story-text-content"
              >
                {currentStory.textContent}
              </p>
            </div>
          ) : currentStory.type === "image" ? (
            <img 
              src={currentStory.mediaUrl || ""} 
              alt="Story" 
              className="w-full h-full object-contain"
              data-testid="story-image"
            />
          ) : (
            <video
              ref={videoRef}
              src={currentStory.mediaUrl || ""}
              className="w-full h-full object-contain"
              autoPlay
              muted={isMuted}
              loop={false}
              playsInline
              onLoadedMetadata={() => startProgress()}
              data-testid="story-video"
            />
          )}
        </div>
        
        {isOwnStory ? (
          <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-4 px-4">
            <div className="flex items-center gap-2 bg-black/50 rounded-full px-4 py-2">
              <Eye className="w-5 h-5 text-white" />
              <span className="text-white text-sm" data-testid="story-views-count">
                {currentStory.viewsCount || 0} views
              </span>
            </div>
            <div className="flex items-center gap-2 bg-black/50 rounded-full px-4 py-2">
              <Heart className="w-5 h-5 text-white" />
              <span className="text-white text-sm" data-testid="story-likes-count">
                {currentStory.likesCount || 0}
              </span>
            </div>
          </div>
        ) : (
          <div className="absolute bottom-4 left-0 right-0 px-4 flex flex-col gap-2">
            <AnimatePresence>
              {showReactions && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="flex justify-center gap-3 bg-black/60 rounded-full px-4 py-2 mx-auto"
                >
                  {REACTIONS.map(reaction => (
                    <button
                      key={reaction}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReact(reaction);
                      }}
                      className="text-2xl"
                      data-testid={`reaction-${reaction}`}
                    >
                      <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d={REACTION_ICONS[reaction]} />
                      </svg>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            
            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
              <Input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Reply to story..."
                className="flex-1 bg-black/50 border-white/20 text-white placeholder:text-white/50"
                onFocus={() => setIsPaused(true)}
                onBlur={() => setIsPaused(false)}
                onKeyPress={(e) => e.key === "Enter" && handleReply()}
                data-testid="input-story-reply"
              />
              <Button
                size="icon"
                variant="ghost"
                className="text-white"
                onClick={() => setShowReactions(s => !s)}
                data-testid="button-show-reactions"
              >
                <Heart className="w-5 h-5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="text-white"
                onClick={handleReply}
                disabled={!replyText.trim() || replyMutation.isPending}
                data-testid="button-send-reply"
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </div>
        )}
        
        <button
          className="absolute left-0 top-1/2 -translate-y-1/2 p-2 text-white/70"
          onClick={(e) => {
            e.stopPropagation();
            goToPrev();
          }}
          disabled={currentIndex === 0}
          data-testid="button-prev-story"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>
        
        <button
          className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-white/70"
          onClick={(e) => {
            e.stopPropagation();
            goToNext();
          }}
          data-testid="button-next-story"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
}
