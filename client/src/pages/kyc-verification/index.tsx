import { useState } from "react";
import { Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

import { useKycCamera, useKycForm } from "./hooks";
import {
  VerificationProgress,
  TermsSection,
  PersonalInfoForm,
  PaymentSection,
  SelfieCapture,
  VerifyingSection,
  ResultSection,
} from "./components";
import type { KycStep, KycFormData, VerificationResult } from "./types";

export default function KYCVerification() {
  const { toast } = useToast();
  const [step, setStep] = useState<KycStep>(1);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<VerificationResult>(null);

  const form = useKycForm();

  const {
    videoRef,
    canvasRef,
    isCameraReady,
    cameraError,
    currentLivenessPrompt,
    livenessChecked,
    startCamera,
    capturePhoto,
    retakePhoto,
  } = useKycCamera({ step, capturedImage });

  const handleTermsAccept = () => {
    if (!termsAccepted) {
      toast({
        title: "Terms Required",
        description: "Please accept the terms and conditions to continue.",
        variant: "destructive",
      });
      return;
    }
    setStep(2);
  };

  const handleInfoSubmit = (_data: KycFormData) => {
    setStep(3);
  };

  const handlePayment = async () => {
    setIsProcessingPayment(true);
    
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    setIsProcessingPayment(false);
    toast({
      title: "Payment Successful",
      description: "Your payment of ₦500 has been processed.",
    });
    setStep(4);
  };

  const handleCapture = () => {
    const image = capturePhoto();
    if (image) {
      setCapturedImage(image);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    retakePhoto();
  };

  const handleSubmitSelfie = async () => {
    if (!capturedImage) {
      toast({
        title: "Photo Required",
        description: "Please capture a photo before submitting.",
        variant: "destructive",
      });
      return;
    }

    setStep(5);
    setIsVerifying(true);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    setIsVerifying(false);
    setVerificationResult("success");
    setStep(6);
  };

  const handleRetry = () => {
    setStep(1);
    setTermsAccepted(false);
    setCapturedImage(null);
    setVerificationResult(null);
    form.reset();
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-6 pb-24">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Shield className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold" data-testid="text-kyc-verification-title">
            Identity Verification
          </h1>
        </div>
        <p className="text-muted-foreground">
          Complete verification to unlock all platform features
        </p>
      </div>

      <VerificationProgress step={step} />

      {step === 1 && (
        <TermsSection
          termsAccepted={termsAccepted}
          onTermsChange={setTermsAccepted}
          onContinue={handleTermsAccept}
        />
      )}

      {step === 2 && (
        <PersonalInfoForm form={form} onSubmit={handleInfoSubmit} />
      )}

      {step === 3 && (
        <PaymentSection
          isProcessing={isProcessingPayment}
          onPayment={handlePayment}
        />
      )}

      {step === 4 && (
        <SelfieCapture
          videoRef={videoRef}
          canvasRef={canvasRef}
          capturedImage={capturedImage}
          isCameraReady={isCameraReady}
          cameraError={cameraError}
          currentLivenessPrompt={currentLivenessPrompt}
          livenessChecked={livenessChecked}
          onCapture={handleCapture}
          onRetake={handleRetake}
          onSubmit={handleSubmitSelfie}
          onRetryCamera={startCamera}
        />
      )}

      {step === 5 && <VerifyingSection />}

      {step === 6 && (
        <ResultSection result={verificationResult} onRetry={handleRetry} />
      )}
    </div>
  );
}
