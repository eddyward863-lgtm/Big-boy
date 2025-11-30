import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Check, X } from "lucide-react";
import type { KycVerificationWithUser, KycReviewData } from "../types";

interface KycReviewDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedKyc: KycVerificationWithUser | null;
  reviewData: KycReviewData;
  onReviewDataChange: (data: KycReviewData) => void;
  onSubmit: () => void;
  isPending: boolean;
  onImagePreview: (url: string | null) => void;
}

export function KycReviewDialog({
  isOpen,
  onOpenChange,
  selectedKyc,
  reviewData,
  onReviewDataChange,
  onSubmit,
  isPending,
  onImagePreview,
}: KycReviewDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Review KYC Verification</DialogTitle>
          <DialogDescription>
            Review the submitted verification documents and decide to approve or reject.
          </DialogDescription>
        </DialogHeader>
        {selectedKyc && (
          <div className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-muted-foreground text-xs">Account Name</Label>
                <p className="font-medium">
                  {selectedKyc.user?.firstName} {selectedKyc.user?.lastName}
                </p>
                <p className="text-sm text-muted-foreground">{selectedKyc.user?.email}</p>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground text-xs">NIN Name</Label>
                <p className="font-medium">
                  {selectedKyc.ninFirstName} {selectedKyc.ninLastName}
                </p>
                {selectedKyc.ninDateOfBirth && (
                  <p className="text-sm text-muted-foreground">DOB: {selectedKyc.ninDateOfBirth}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-muted-foreground text-xs">Selfie Image</Label>
                {selectedKyc.selfieUrl ? (
                  <div className="border rounded-lg overflow-hidden">
                    <img 
                      src={selectedKyc.selfieUrl} 
                      alt="User Selfie" 
                      className="w-full h-48 object-cover cursor-pointer"
                      loading="lazy"
                      onClick={() => onImagePreview(selectedKyc.selfieUrl)}
                    />
                  </div>
                ) : (
                  <div className="border rounded-lg h-48 flex items-center justify-center bg-muted">
                    <p className="text-muted-foreground text-sm">No selfie available</p>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label className="text-muted-foreground text-xs">NIN Photo</Label>
                {selectedKyc.ninPhotoUrl ? (
                  <div className="border rounded-lg overflow-hidden">
                    <img 
                      src={selectedKyc.ninPhotoUrl} 
                      alt="NIN Photo" 
                      className="w-full h-48 object-cover cursor-pointer"
                      loading="lazy"
                      onClick={() => onImagePreview(selectedKyc.ninPhotoUrl)}
                    />
                  </div>
                ) : (
                  <div className="border rounded-lg h-48 flex items-center justify-center bg-muted">
                    <p className="text-muted-foreground text-sm">No NIN photo available</p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="action">Decision</Label>
              <Select
                value={reviewData.action}
                onValueChange={(value: "approve" | "reject") => 
                  onReviewDataChange({ ...reviewData, action: value })
                }
              >
                <SelectTrigger data-testid="select-kyc-action">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="approve">
                    <span className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-600" />
                      Approve Verification
                    </span>
                  </SelectItem>
                  <SelectItem value="reject">
                    <span className="flex items-center gap-2">
                      <X className="h-4 w-4 text-red-600" />
                      Reject Verification
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                value={reviewData.notes}
                onChange={(e) => onReviewDataChange({ ...reviewData, notes: e.target.value })}
                placeholder="Add any notes about this verification..."
                className="min-h-20"
                data-testid="input-kyc-notes"
              />
            </div>

            {reviewData.action === "reject" && (
              <div className="space-y-2">
                <Label htmlFor="rejectionReason">Rejection Reason (required)</Label>
                <Textarea
                  id="rejectionReason"
                  value={reviewData.rejectionReason}
                  onChange={(e) => onReviewDataChange({ ...reviewData, rejectionReason: e.target.value })}
                  placeholder="Explain why this verification is being rejected..."
                  className="min-h-20"
                  data-testid="input-kyc-rejection-reason"
                />
              </div>
            )}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={onSubmit}
            disabled={isPending}
            variant={reviewData.action === "reject" ? "destructive" : "default"}
            data-testid="button-submit-kyc-review"
          >
            {isPending 
              ? "Processing..." 
              : reviewData.action === "approve" 
                ? "Approve" 
                : "Reject"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface ImagePreviewDialogProps {
  imageUrl: string | null;
  onClose: () => void;
}

export function ImagePreviewDialog({ imageUrl, onClose }: ImagePreviewDialogProps) {
  return (
    <Dialog open={!!imageUrl} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Image Preview</DialogTitle>
        </DialogHeader>
        {imageUrl && (
          <div className="flex justify-center">
            <img 
              src={imageUrl} 
              alt="Preview" 
              className="max-w-full max-h-[70vh] object-contain rounded-lg"
              loading="lazy"
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
