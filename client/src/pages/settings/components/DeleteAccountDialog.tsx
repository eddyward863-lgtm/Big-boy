import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";

interface DeleteAccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  username: string;
  usernameConfirmation: string;
  onUsernameConfirmationChange: (value: string) => void;
  onConfirmDelete: () => void;
  isDeleting: boolean;
}

export function DeleteAccountDialog({
  open,
  onOpenChange,
  username,
  usernameConfirmation,
  onUsernameConfirmationChange,
  onConfirmDelete,
  isDeleting,
}: DeleteAccountDialogProps) {
  const handleClose = () => {
    onOpenChange(false);
    onUsernameConfirmationChange("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Confirm Account Deletion
          </DialogTitle>
          <DialogDescription>
            This action will schedule your account for permanent deletion. To confirm, please type your username or email below.
          </DialogDescription>
        </DialogHeader>

        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>This will delete:</AlertTitle>
          <AlertDescription>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>All your product listings</li>
              <li>Your wallet balance and transaction history</li>
              <li>All messages and conversations</li>
              <li>Your reviews and ratings</li>
              <li>All personal information</li>
            </ul>
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <Label htmlFor="username-confirmation">
            Type <span className="font-mono font-bold">{username}</span> or your email to confirm
          </Label>
          <Input
            id="username-confirmation"
            value={usernameConfirmation}
            onChange={(e) => onUsernameConfirmationChange(e.target.value)}
            placeholder="Enter username or email"
            data-testid="input-username-confirmation"
          />
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={handleClose}
            data-testid="button-cancel-dialog"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirmDelete}
            disabled={isDeleting || !usernameConfirmation.trim()}
            data-testid="button-confirm-delete"
          >
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Requesting...
              </>
            ) : (
              <>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete My Account
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
