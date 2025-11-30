import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Link2 } from "lucide-react";
import { DEFAULT_PROMPT, MAX_PROMPT_LENGTH } from "../constants";

interface CreateLinkFormProps {
  onClose: () => void;
  onSubmit: (data: { prompt: string }) => void;
  isPending: boolean;
}

function CreateLinkForm({ onClose, onSubmit, isPending }: CreateLinkFormProps) {
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ prompt });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="prompt">Prompt Message</Label>
        <Input
          id="prompt"
          data-testid="input-link-prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Send me an anonymous message..."
          maxLength={MAX_PROMPT_LENGTH}
        />
        <p className="text-xs text-muted-foreground">This is what people will see when they visit your link</p>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button 
          type="submit" 
          data-testid="button-create-link"
          disabled={isPending}
          className="bg-purple-600 hover:bg-purple-700"
        >
          {isPending ? "Creating..." : "Create Link"}
        </Button>
      </DialogFooter>
    </form>
  );
}

interface CreateLinkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { prompt: string }) => void;
  isPending: boolean;
}

export function CreateLinkDialog({ open, onOpenChange, onSubmit, isPending }: CreateLinkDialogProps) {
  const handleSubmit = (data: { prompt: string }) => {
    onSubmit(data);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-900 border-zinc-800">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5 text-purple-400" />
            Create Secret Message Link
          </DialogTitle>
          <DialogDescription>
            Create a link that you can share. Anyone with the link can send you anonymous messages.
          </DialogDescription>
        </DialogHeader>
        <CreateLinkForm 
          onClose={() => onOpenChange(false)} 
          onSubmit={handleSubmit}
          isPending={isPending}
        />
      </DialogContent>
    </Dialog>
  );
}
