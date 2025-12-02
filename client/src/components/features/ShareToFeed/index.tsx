import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Share, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export type ShareableContentType = "product" | "novel" | "hostel" | "entertainment";

interface ShareableContent {
  id: string;
  type: ShareableContentType;
  title: string;
  description?: string;
  imageUrl?: string;
  price?: number;
  authorName?: string;
}

interface ShareToFeedButtonProps {
  content: ShareableContent;
  variant?: "default" | "outline" | "ghost" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
  showLabel?: boolean;
}

const contentTypeLabels: Record<ShareableContentType, string> = {
  product: "product",
  novel: "story",
  hostel: "hostel",
  entertainment: "content",
};

const contentTypeHashtags: Record<ShareableContentType, string[]> = {
  product: ["#EKSUMarketplace", "#ForSale"],
  novel: ["#EKSUStories", "#ReadNow"],
  hostel: ["#EKSUHostels", "#StudentHousing"],
  entertainment: ["#EKSUEntertainment"],
};

export function ShareToFeedButton({
  content,
  variant = "ghost",
  size = "icon",
  className = "",
  showLabel = false,
}: ShareToFeedButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [postContent, setPostContent] = useState("");
  const { toast } = useToast();

  const createPostMutation = useMutation({
    mutationFn: async (data: { content: string; images?: string[] }) => {
      const response = await apiRequest("POST", "/api/social-posts", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Shared to feed!",
        description: "Your post has been published.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/social-posts"] });
      setIsOpen(false);
      setPostContent("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to share",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const generatePostContent = () => {
    const typeLabel = contentTypeLabels[content.type];
    const hashtags = contentTypeHashtags[content.type].join(" ");
    
    let baseContent = "";
    
    if (content.type === "product") {
      baseContent = `Check out this ${typeLabel}! ${content.title}`;
      if (content.price) {
        baseContent += ` - N${content.price.toLocaleString()}`;
      }
    } else if (content.type === "novel") {
      baseContent = `Just discovered this amazing story: "${content.title}"`;
      if (content.authorName) {
        baseContent += ` by ${content.authorName}`;
      }
    } else if (content.type === "hostel") {
      baseContent = `Looking for accommodation? Check out ${content.title}!`;
    } else {
      baseContent = `Check this out: ${content.title}`;
    }

    return `${baseContent}\n\n${hashtags}`;
  };

  const handleOpen = () => {
    setPostContent(generatePostContent());
    setIsOpen(true);
  };

  const handleShare = () => {
    if (!postContent.trim()) {
      toast({
        title: "Empty post",
        description: "Please write something to share.",
        variant: "destructive",
      });
      return;
    }

    const images = content.imageUrl ? [content.imageUrl] : [];
    createPostMutation.mutate({ content: postContent, images });
  };

  const maxLength = 1000;
  const charCount = postContent.length;
  const isOverLimit = charCount > maxLength;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant={variant} 
          size={size} 
          className={className}
          onClick={handleOpen}
          data-testid={`button-share-feed-${content.type}-${content.id}`}
        >
          <Share className="h-4 w-4" />
          {showLabel && <span className="ml-2">Share to Feed</span>}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Share to Your Feed</DialogTitle>
          <DialogDescription>
            Create a post about this {contentTypeLabels[content.type]} to share with your followers.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Card className="bg-muted/50">
            <CardContent className="p-3">
              <div className="flex gap-3">
                {content.imageUrl && (
                  <img
                    src={content.imageUrl}
                    alt={content.title}
                    className="w-16 h-16 object-cover rounded-md"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm line-clamp-1">{content.title}</p>
                  {content.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                      {content.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="text-xs">
                      {content.type.charAt(0).toUpperCase() + content.type.slice(1)}
                    </Badge>
                    {content.price && (
                      <span className="text-xs font-medium text-green-600 dark:text-green-400">
                        N{content.price.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <Textarea
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              placeholder="Write something about this..."
              className="min-h-[120px] resize-none"
              maxLength={maxLength + 50}
              data-testid="textarea-share-content"
            />
            <div className="flex justify-end">
              <span className={`text-xs ${isOverLimit ? 'text-destructive' : 'text-muted-foreground'}`}>
                {charCount}/{maxLength}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setIsOpen(false)}
            data-testid="button-cancel-share"
          >
            Cancel
          </Button>
          <Button
            onClick={handleShare}
            disabled={createPostMutation.isPending || isOverLimit || !postContent.trim()}
            data-testid="button-submit-share"
          >
            {createPostMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Sharing...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Share
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
