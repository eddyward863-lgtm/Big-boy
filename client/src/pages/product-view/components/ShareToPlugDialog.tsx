import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Send, Link2, ExternalLink, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import type { ProductWithSellerSettings } from "../types";

interface ShareToPlugDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: ProductWithSellerSettings | null;
}

export function ShareToPlugDialog({ open, onOpenChange, product }: ShareToPlugDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [message, setMessage] = useState("");

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  const shareToPlugMutation = useMutation({
    mutationFn: async (data: { content: string }) => {
      const response = await apiRequest("POST", "/api/social-posts", { content: data.content });
      if (!response.ok) {
        throw new Error("Failed to create post");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Shared to The Plug!",
        description: "Your post has been published to The Plug feed",
      });
      setMessage("");
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] });
    },
    onError: () => {
      toast({
        title: "Failed to share",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleShare = () => {
    if (!product) return;

    const productUrl = `${window.location.origin}/products/${product.id}`;
    const price = typeof product.price === "number" 
      ? product.price 
      : parseFloat(product.price as unknown as string) || 0;
    
    const productInfo = `${product.title} - ₦${price.toLocaleString()}`;
    const fullContent = message.trim()
      ? `${message.trim()}\n\n${productInfo}\n${productUrl}`
      : `Check out this product: ${productInfo}\n${productUrl}`;

    shareToPlugMutation.mutate({ content: fullContent });
  };

  const price = product 
    ? (typeof product.price === "number" 
        ? product.price 
        : parseFloat(product.price as unknown as string) || 0)
    : 0;

  const productImage = product?.images?.[0] || "/placeholder-product.png";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="h-5 w-5 text-primary" />
            Share to The Plug
          </DialogTitle>
        </DialogHeader>

        {product && (
          <div className="space-y-4">
            <div className="flex gap-3">
              <Avatar className="h-10 w-10 flex-shrink-0">
                <AvatarImage src={user?.profileImageUrl || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary font-medium">
                  {getInitials(user?.firstName, user?.lastName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <Textarea
                  placeholder="Write something about this product..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="resize-none min-h-[100px] border-muted"
                  maxLength={500}
                  data-testid="input-share-message"
                />
                <div className="text-xs text-muted-foreground text-right mt-1">
                  {message.length}/500
                </div>
              </div>
            </div>

            <div className="rounded-lg border bg-muted/30 p-3">
              <div className="flex gap-3">
                <div className="w-16 h-16 flex-shrink-0 rounded-md overflow-hidden bg-muted">
                  <img
                    src={productImage}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm truncate" data-testid="text-share-product-title">
                    {product.title}
                  </h4>
                  <p className="text-lg font-bold text-primary" data-testid="text-share-product-price">
                    ₦{price.toLocaleString()}
                  </p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                    <Link2 className="h-3 w-3" />
                    <span className="truncate">Link to product page</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-md p-3">
              <ExternalLink className="h-4 w-4 flex-shrink-0" />
              <span>Your post will include a link to this product that others can click to view details.</span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel-share"
              >
                Cancel
              </Button>
              <Button
                onClick={handleShare}
                disabled={shareToPlugMutation.isPending}
                data-testid="button-confirm-share"
              >
                {shareToPlugMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Share to The Plug
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
