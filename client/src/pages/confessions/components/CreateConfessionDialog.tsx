import { useState, useCallback } from "react";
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
import { Eye, AlertTriangle, ShieldAlert } from "lucide-react";
import { MOODS, MOOD_COLORS } from "../constants";
import { useCreateConfession } from "../hooks";
import type { MoodValue } from "../types";

const CREATE_CATEGORIES = [
  { value: "campus_life", label: "Campus Life" },
  { value: "relationships", label: "Relationships" },
  { value: "academic", label: "Academic" },
  { value: "funny", label: "Funny" },
  { value: "serious", label: "Serious" },
];

const MAX_CHARACTERS = 500;

interface CreateConfessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateConfessionDialog({ open, onOpenChange }: CreateConfessionDialogProps) {
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState("campus_life");
  const [selectedMood, setSelectedMood] = useState<MoodValue | null>(null);
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [hasContentWarning, setHasContentWarning] = useState(false);
  
  const createMutation = useCreateConfession();

  const handleSubmit = useCallback((e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    createMutation.mutate(
      { 
        content: newContent, 
        category: newCategory, 
        isAnonymous,
        mood: selectedMood || undefined,
        hasContentWarning,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          setNewContent("");
          setNewCategory("campus_life");
          setSelectedMood(null);
          setIsAnonymous(true);
          setHasContentWarning(false);
        },
      }
    );
  }, [createMutation, newContent, newCategory, isAnonymous, selectedMood, hasContentWarning, onOpenChange]);

  const handleCancel = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onOpenChange(false);
  }, [onOpenChange]);

  const handleTextareaFocus = useCallback((e: React.FocusEvent<HTMLTextAreaElement>) => {
    e.stopPropagation();
  }, []);

  const handleTextareaClick = useCallback((e: React.MouseEvent<HTMLTextAreaElement>) => {
    e.stopPropagation();
  }, []);

  const handleTextareaPointerDown = useCallback((e: React.PointerEvent<HTMLTextAreaElement>) => {
    e.stopPropagation();
  }, []);

  const handlePointerDownOutside = useCallback((e: Event) => {
    e.preventDefault();
  }, []);

  const handleInteractOutside = useCallback((e: Event) => {
    e.preventDefault();
  }, []);

  const charactersRemaining = MAX_CHARACTERS - newContent.length;
  const isOverLimit = charactersRemaining < 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="sm:max-w-md"
        onPointerDownOutside={handlePointerDownOutside}
        onInteractOutside={handleInteractOutside}
      >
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={newCategory} onValueChange={setNewCategory}>
                <SelectTrigger data-testid="select-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CREATE_CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="mood">Mood (optional)</Label>
              <Select value={selectedMood || ""} onValueChange={(v) => setSelectedMood(v as MoodValue || null)}>
                <SelectTrigger data-testid="select-mood">
                  <SelectValue placeholder="Select mood" />
                </SelectTrigger>
                <SelectContent>
                  {MOODS.map((mood) => (
                    <SelectItem key={mood.value} value={mood.value}>
                      <span className="flex items-center gap-2">
                        <mood.icon className={`h-4 w-4 ${MOOD_COLORS[mood.value]}`} />
                        {mood.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="content">Your Confession</Label>
            <Textarea
              id="content"
              placeholder="What's on your mind..."
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              onFocus={handleTextareaFocus}
              onClick={handleTextareaClick}
              onPointerDown={handleTextareaPointerDown}
              className="min-h-[120px] resize-none"
              maxLength={MAX_CHARACTERS}
              data-testid="textarea-confession"
            />
            <p className={`text-xs mt-1 text-right ${isOverLimit ? "text-red-500" : charactersRemaining <= 50 ? "text-yellow-500" : "text-muted-foreground"}`}>
              {newContent.length}/{MAX_CHARACTERS}
            </p>
          </div>
          <div className="space-y-3">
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
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Switch 
                  id="content-warning" 
                  checked={hasContentWarning} 
                  onCheckedChange={setHasContentWarning}
                  data-testid="switch-content-warning"
                />
                <Label htmlFor="content-warning" className="flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4" />
                  Content Warning
                </Label>
              </div>
            </div>
          </div>
          {hasContentWarning && (
            <div className="flex items-center gap-2 p-2 rounded-md bg-orange-500/10 text-orange-600 dark:text-orange-400">
              <ShieldAlert className="h-4 w-4 flex-shrink-0" />
              <span className="text-xs">This confession will be marked with a content warning for sensitive topics</span>
            </div>
          )}
          {!isAnonymous && (
            <div className="flex items-center gap-2 p-2 rounded-md bg-yellow-500/10 text-yellow-600 dark:text-yellow-400">
              <AlertTriangle className="h-4 w-4 flex-shrink-0" />
              <span className="text-xs">Your name and profile will be visible to others</span>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button 
            type="button"
            variant="outline" 
            onClick={handleCancel} 
            data-testid="button-cancel-confession"
          >
            Cancel
          </Button>
          <Button 
            type="button"
            onClick={handleSubmit}
            disabled={newContent.trim().length < 10 || isOverLimit || createMutation.isPending}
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
