import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Eye, AlertTriangle } from "lucide-react";
import { CATEGORIES } from "../constants";
import { useCreateConfession } from "../hooks";

interface CreateConfessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateConfessionDialog({ open, onOpenChange }: CreateConfessionDialogProps) {
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState("general");
  const [isAnonymous, setIsAnonymous] = useState(true);
  
  const createMutation = useCreateConfession();

  const handleSubmit = () => {
    createMutation.mutate(
      { content: newContent, category: newCategory, isAnonymous },
      {
        onSuccess: () => {
          onOpenChange(false);
          setNewContent("");
          setNewCategory("general");
          setIsAnonymous(true);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-purple-500" />
            New Confession
          </DialogTitle>
          <DialogDescription>
            Share your thoughts with the community. You can choose to be anonymous.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="category">Category</Label>
            <Select value={newCategory} onValueChange={setNewCategory}>
              <SelectTrigger data-testid="select-category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.filter(c => c.value !== "all").map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    <span className="flex items-center gap-2">
                      <cat.icon className="h-4 w-4" />
                      {cat.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="content">Your Confession</Label>
            <Textarea
              id="content"
              placeholder="What's on your mind..."
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="min-h-[120px] resize-none"
              maxLength={2000}
              data-testid="textarea-confession"
            />
            <p className="text-xs text-muted-foreground mt-1 text-right">
              {newContent.length}/2000
            </p>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Switch 
                id="anonymous" 
                checked={isAnonymous} 
                onCheckedChange={setIsAnonymous}
                data-testid="switch-anonymous"
              />
              <Label htmlFor="anonymous" className="flex items-center gap-1.5">
                <Eye className="h-4 w-4" />
                Post Anonymously
              </Label>
            </div>
          </div>
          {!isAnonymous && (
            <div className="flex items-center gap-2 p-2 rounded-md bg-yellow-500/10 text-yellow-600 dark:text-yellow-400">
              <AlertTriangle className="h-4 w-4 flex-shrink-0" />
              <span className="text-xs">Your name and profile will be visible to others</span>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={newContent.trim().length < 10 || createMutation.isPending}
            className="bg-purple-600 hover:bg-purple-700"
            data-testid="button-submit-confession"
          >
            {createMutation.isPending ? "Posting..." : "Post Confession"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
