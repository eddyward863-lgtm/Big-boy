import { z } from "zod";
import { kycFormSchema } from "./constants";

export type KycStep = 1 | 2 | 3 | 4 | 5 | 6;

export type KycFormData = z.infer<typeof kycFormSchema>;

export type VerificationResult = "success" | "failure" | null;

export interface KycState {
  step: KycStep;
  termsAccepted: boolean;
  capturedImage: string | null;
  isProcessingPayment: boolean;
  isVerifying: boolean;
  verificationResult: VerificationResult;
  cameraError: string | null;
  isCameraReady: boolean;
  currentLivenessPrompt: number;
  livenessChecked: boolean;
}

export interface CameraRefs {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  streamRef: React.MutableRefObject<MediaStream | null>;
}
