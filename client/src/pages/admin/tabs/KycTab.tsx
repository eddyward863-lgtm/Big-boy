import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScanFace } from "lucide-react";
import { KycTable, KycReviewDialog, ImagePreviewDialog } from "../components";
import { usePendingKyc, useReviewKyc } from "../hooks";
import type { KycVerificationWithUser, KycReviewData } from "../types";

const defaultReviewData: KycReviewData = {
  action: "approve",
  notes: "",
  rejectionReason: "",
};

export function KycTab() {
  const { toast } = useToast();
  const [kycReviewDialogOpen, setKycReviewDialogOpen] = useState(false);
  const [selectedKyc, setSelectedKyc] = useState<KycVerificationWithUser | null>(null);
  const [kycReviewData, setKycReviewData] = useState<KycReviewData>(defaultReviewData);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  const { data: pendingKyc, isLoading } = usePendingKyc();
  const reviewKycMutation = useReviewKyc();

  const handleOpenKycReview = (kyc: KycVerificationWithUser) => {
    setSelectedKyc(kyc);
    setKycReviewData(defaultReviewData);
    setKycReviewDialogOpen(true);
  };

  const handleSubmitKycReview = () => {
    if (!selectedKyc) return;
    
    if (kycReviewData.action === "reject" && !kycReviewData.rejectionReason.trim()) {
      toast({
        title: "Error",
        description: "Rejection reason is required when rejecting a verification",
        variant: "destructive",
      });
      return;
    }

    reviewKycMutation.mutate({
      kycId: selectedKyc.id,
      action: kycReviewData.action,
      notes: kycReviewData.notes || undefined,
      rejectionReason: kycReviewData.action === "reject" ? kycReviewData.rejectionReason : undefined,
    }, {
      onSuccess: () => {
        setKycReviewDialogOpen(false);
        setSelectedKyc(null);
        setKycReviewData(defaultReviewData);
      },
    });
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ScanFace className="h-5 w-5" />
            KYC Verification Review
          </CardTitle>
        </CardHeader>
        <CardContent>
          <KycTable
            pendingKyc={pendingKyc}
            isLoading={isLoading}
            onReview={handleOpenKycReview}
            onImagePreview={setImagePreviewUrl}
          />
        </CardContent>
      </Card>

      <KycReviewDialog
        isOpen={kycReviewDialogOpen}
        onOpenChange={setKycReviewDialogOpen}
        selectedKyc={selectedKyc}
        reviewData={kycReviewData}
        onReviewDataChange={setKycReviewData}
        onSubmit={handleSubmitKycReview}
        isPending={reviewKycMutation.isPending}
        onImagePreview={setImagePreviewUrl}
      />

      <ImagePreviewDialog
        imageUrl={imagePreviewUrl}
        onClose={() => setImagePreviewUrl(null)}
      />
    </>
  );
}
