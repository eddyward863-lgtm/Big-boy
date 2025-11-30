import { Loader2, Flag } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ReportUserDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  reportReason: string;
  setReportReason: (reason: string) => void;
  reportDescription: string;
  setReportDescription: (description: string) => void;
  isPending: boolean;
  onSubmit: () => void;
}

export function ReportUserDialog({
  isOpen,
  onOpenChange,
  reportReason,
  setReportReason,
  reportDescription,
  setReportDescription,
  isPending,
  onSubmit,
}: ReportUserDialogProps) {
  const handleCancel = () => {
    setReportReason("");
    setReportDescription("");
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Flag className="h-5 w-5 text-destructive" />
            Report User
          </AlertDialogTitle>
          <AlertDialogDescription>
            Help us keep EKSU Marketplace safe. Please tell us why you're reporting this user.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="report-reason">Reason for report</Label>
            <Select value={reportReason} onValueChange={setReportReason}>
              <SelectTrigger id="report-reason" data-testid="select-report-reason">
                <SelectValue placeholder="Select a reason" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="spam">Spam or fake account</SelectItem>
                <SelectItem value="scam">Scam or fraud</SelectItem>
                <SelectItem value="harassment">Harassment or bullying</SelectItem>
                <SelectItem value="inappropriate">Inappropriate content</SelectItem>
                <SelectItem value="impersonation">Impersonation</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="report-description">Additional details (optional)</Label>
            <Textarea
              id="report-description"
              placeholder="Provide any additional context that might help us investigate..."
              value={reportDescription}
              onChange={(e) => setReportDescription(e.target.value)}
              rows={3}
              data-testid="input-report-description"
            />
          </div>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel 
            onClick={handleCancel}
            data-testid="button-cancel-report"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onSubmit}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            disabled={!reportReason || isPending}
            data-testid="button-submit-report"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Report"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
