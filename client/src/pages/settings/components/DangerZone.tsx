import { format, differenceInDays } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Trash2, AlertTriangle, Clock, X, Loader2 } from "lucide-react";
import type { UserSettings } from "../types";

interface DangerZoneProps {
  settings: UserSettings | undefined;
  onDeleteClick: () => void;
  onCancelDeletion: () => void;
  isCancellingDeletion: boolean;
}

export function DangerZone({
  settings,
  onDeleteClick,
  onCancelDeletion,
  isCancellingDeletion,
}: DangerZoneProps) {
  const deletionRequested = !!settings?.deletionRequestedAt;
  const deletionDate = settings?.deletionScheduledFor ? new Date(settings.deletionScheduledFor) : null;
  const daysUntilDeletion = deletionDate ? differenceInDays(deletionDate, new Date()) : null;

  return (
    <Card className="border-destructive/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-destructive">
          <Trash2 className="h-5 w-5" />
          Delete Account
        </CardTitle>
        <CardDescription>Permanently delete your account and all data</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Warning: Account Deletion Policy</AlertTitle>
          <AlertDescription>
            When you request account deletion, your account will be scheduled for permanent deletion after a 30-day grace period. 
            During this time, you can cancel the deletion request. After 30 days, all your data including listings, messages, 
            wallet balance, and personal information will be permanently deleted and cannot be recovered.
          </AlertDescription>
        </Alert>

        {deletionRequested && deletionDate && daysUntilDeletion !== null ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-4 bg-destructive/10 rounded-md border border-destructive/20">
              <Clock className="h-5 w-5 text-destructive" />
              <div>
                <p className="font-medium text-destructive" data-testid="text-deletion-status">
                  Account Deletion Scheduled
                </p>
                <p className="text-sm text-muted-foreground" data-testid="text-deletion-countdown">
                  Your account will be deleted in {daysUntilDeletion} days 
                  ({format(deletionDate, "MMMM d, yyyy")})
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={onCancelDeletion}
              disabled={isCancellingDeletion}
              data-testid="button-cancel-deletion"
            >
              {isCancellingDeletion ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Cancelling...
                </>
              ) : (
                <>
                  <X className="mr-2 h-4 w-4" />
                  Cancel Deletion
                </>
              )}
            </Button>
          </div>
        ) : (
          <Button
            variant="destructive"
            onClick={onDeleteClick}
            data-testid="button-delete-account"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete Account
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
