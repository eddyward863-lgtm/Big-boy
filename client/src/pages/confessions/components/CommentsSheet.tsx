import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { MessageCircle, Send } from "lucide-react";
import { CommentItem } from "./CommentItem";
import { useConfessionDetail, useAddComment } from "../hooks";

interface CommentsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  confessionId: string | null;
}

export function CommentsSheet({ open, onOpenChange, confessionId }: CommentsSheetProps) {
  const [commentContent, setCommentContent] = useState("");
  const [isCommentAnonymous, setIsCommentAnonymous] = useState(false);
  
  const { data: selectedConfession, refetch } = useConfessionDetail(confessionId);
  const commentMutation = useAddComment(confessionId, () => {
    setCommentContent("");
    setIsCommentAnonymous(false);
    refetch();
  });

  const handleClose = (openState: boolean) => {
    if (!openState) {
      onOpenChange(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-xl px-4 pb-safe">
        <div className="mx-auto w-12 h-1.5 bg-muted-foreground/30 rounded-full mb-4 mt-2" />
        <SheetHeader className="text-left pb-3">
          <SheetTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-purple-500" />
            Comments
          </SheetTitle>
        </SheetHeader>
        {selectedConfession && (
          <div className="flex flex-col h-[calc(100%-4rem)]">
            <div className="p-3 rounded-lg bg-muted/50 border border-border/50 mb-4">
              <p className="text-sm text-foreground line-clamp-3">{selectedConfession.content}</p>
            </div>
            
            <ScrollArea className="flex-1 -mx-4 px-4">
              <div className="pr-2">
                {selectedConfession.comments && selectedConfession.comments.length > 0 ? (
                  selectedConfession.comments.map((comment) => (
                    <CommentItem key={comment.id} comment={comment} />
                  ))
                ) : (
                  <div className="text-center py-12">
                    <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
                    <p className="text-sm text-muted-foreground">
                      No comments yet. Be the first!
                    </p>
                  </div>
                )}
              </div>
            </ScrollArea>

            <div className="pt-4 border-t mt-auto keyboard-aware-input">
              <Textarea
                placeholder="Add a comment..."
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                className="min-h-[60px] resize-none mb-3"
                maxLength={1000}
                data-testid="textarea-comment"
              />
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Switch 
                    id="comment-anonymous" 
                    checked={isCommentAnonymous} 
                    onCheckedChange={setIsCommentAnonymous}
                    data-testid="switch-comment-anonymous"
                  />
                  <Label htmlFor="comment-anonymous" className="text-sm">Anonymous</Label>
                </div>
                <Button 
                  onClick={() => commentMutation.mutate({ content: commentContent, isAnonymous: isCommentAnonymous })}
                  disabled={!commentContent.trim() || commentMutation.isPending}
                  className="bg-purple-600 hover:bg-purple-700"
                  data-testid="button-submit-comment"
                >
                  <Send className="h-4 w-4 mr-2" />
                  {commentMutation.isPending ? "Posting..." : "Comment"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
