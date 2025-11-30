import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import type { DeleteTarget } from "../types";

interface DeleteConfirmDialogProps {
  target: DeleteTarget | null;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}

export function DeleteConfirmDialog({ 
  target, 
  onClose, 
  onConfirm, 
  isPending 
}: DeleteConfirmDialogProps) {
  return (
    <Dialog open={!!target} onOpenChange={() => onClose()}>
      <DialogContent className="bg-zinc-900 border-zinc-800">
        <DialogHeader>
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogDescription>
            {target?.type === 'link' 
              ? "Are you sure you want to delete this link? All messages associated with it will also be deleted."
              : "Are you sure you want to delete this message? This action cannot be undone."
            }
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button 
            variant="destructive"
            data-testid="button-confirm-delete"
            onClick={onConfirm}
            disabled={isPending}
          >
            {isPending ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
