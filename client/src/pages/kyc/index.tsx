import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useKycStatus, useKycSubmit } from "./hooks";
import {
  KycProgressBar,
  KycAlreadyVerifiedView,
  KycReviewStatus,
  KycRejectedView,
  KycInfoStep,
  KycNinForm,
  KycSelfieCapture,
  KycProcessingView,
  KycSuccessView,
  KycLoadingState,
} from "./components";
import { KYC_STATUSES } from "./constants";
import type { KycStep, KycFormData } from "./types";

export default function KycPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { kycStatus, isLoading, refreshStatus } = useKycStatus();
  const {
    initiatePaymentMutation,
    submitNinMutation,
    uploadSelfieMutation,
    refreshVerificationStatus,
  } = useKycSubmit();

  const [step, setStep] = useState<KycStep>("info");
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const [currentKycId, setCurrentKycId] = useState<string | null>(null);

  const handleStartVerification = () => {
    initiatePaymentMutation.mutate(undefined, {
      onSuccess: (data) => {
        setCurrentKycId(data.kycId);
        if (data.paymentUrl) {
          window.open(data.paymentUrl, "_blank");
        }
        setStep("nin");
        toast({
          title: "Payment initiated",
          description: "Complete the payment in the new window, then continue here.",
        });
      },
    });
  };

  const handleSubmitNin = (data: KycFormData) => {
    submitNinMutation.mutate(
      { ...data, kycId: currentKycId },
      {
        onSuccess: (result) => {
          setCurrentKycId(result.kycId);
          setStep("selfie");
          toast({
            title: "NIN verified",
            description: "Now take a clear selfie for comparison.",
          });
        },
      }
    );
  };

  const handleSelfieChange = (file: File | null, preview: string | null) => {
    setSelfieFile(file);
    setSelfiePreview(preview);
  };

  const handleSubmitSelfie = () => {
    if (!selfieFile || !currentKycId) return;

    uploadSelfieMutation.mutate(
      { file: selfieFile, kycId: currentKycId },
      {
        onSuccess: async () => {
          setStep("processing");
          await refreshVerificationStatus();
          setStep("result");
        },
      }
    );
  };

  const handleRetry = () => {
    setStep("info");
    setSelfieFile(null);
    setSelfiePreview(null);
    setCurrentKycId(null);
  };

  if (isLoading) {
    return <KycLoadingState />;
  }

  if (user?.isVerified || user?.ninVerified) {
    return <KycAlreadyVerifiedView />;
  }

  if (kycStatus?.status === KYC_STATUSES.PENDING || kycStatus?.status === KYC_STATUSES.IN_REVIEW) {
    return <KycReviewStatus kycStatus={kycStatus} onRefresh={refreshStatus} />;
  }

  if (kycStatus?.status === KYC_STATUSES.REJECTED) {
    return <KycRejectedView kycStatus={kycStatus} onRetry={handleRetry} />;
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold" data-testid="text-kyc-title">
          Identity Verification
        </h1>
        <p className="text-muted-foreground">
          Verify your identity to unlock all platform features
        </p>
      </div>

      <KycProgressBar step={step} />

      {step === "info" && (
        <KycInfoStep
          onStartVerification={handleStartVerification}
          isPending={initiatePaymentMutation.isPending}
        />
      )}

      {step === "nin" && (
        <KycNinForm
          defaultValues={{
            firstName: user?.firstName || "",
            lastName: user?.lastName || "",
          }}
          onSubmit={handleSubmitNin}
          isPending={submitNinMutation.isPending}
        />
      )}

      {step === "selfie" && (
        <KycSelfieCapture
          selfiePreview={selfiePreview}
          onSelfieChange={handleSelfieChange}
          onSubmit={handleSubmitSelfie}
          isPending={uploadSelfieMutation.isPending}
          hasSelfie={!!selfieFile}
        />
      )}

      {step === "processing" && <KycProcessingView />}

      {step === "result" && kycStatus?.status === KYC_STATUSES.APPROVED && (
        <KycSuccessView kycStatus={kycStatus} />
      )}
    </div>
  );
}
