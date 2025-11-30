import { Camera, Check, RefreshCw, Loader2, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { LIVENESS_PROMPTS } from "../constants";

interface SelfieCaptureProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  capturedImage: string | null;
  isCameraReady: boolean;
  cameraError: string | null;
  currentLivenessPrompt: number;
  livenessChecked: boolean;
  onCapture: () => void;
  onRetake: () => void;
  onSubmit: () => void;
  onRetryCamera: () => void;
}

export function SelfieCapture({
  videoRef,
  canvasRef,
  capturedImage,
  isCameraReady,
  cameraError,
  currentLivenessPrompt,
  livenessChecked,
  onCapture,
  onRetake,
  onSubmit,
  onRetryCamera,
}: SelfieCaptureProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Camera className="h-5 w-5 text-primary" />
          <CardTitle>Capture Selfie</CardTitle>
        </div>
        <CardDescription>
          Take a clear photo of your face for identity verification
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {cameraError ? (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Camera Error</AlertTitle>
            <AlertDescription>{cameraError}</AlertDescription>
          </Alert>
        ) : null}

        {!capturedImage && !cameraError && (
          <Alert>
            <Camera className="h-4 w-4" />
            <AlertTitle>Photo Tips</AlertTitle>
            <AlertDescription>
              <ul className="list-disc pl-4 mt-1 text-sm">
                <li>Ensure good lighting on your face</li>
                <li>Look directly at the camera</li>
                <li>Remove glasses or face coverings</li>
                <li>Keep a neutral expression</li>
              </ul>
            </AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col items-center space-y-4">
          {!capturedImage ? (
            <>
              <div
                className="relative w-64 h-64 rounded-full overflow-hidden border-4 border-primary bg-muted flex items-center justify-center"
                data-testid="camera-container"
              >
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                  data-testid="video-camera-feed"
                />
                {!isCameraReady && !cameraError && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                )}
              </div>

              {isCameraReady && !livenessChecked && (
                <div className="text-center p-3 rounded-md bg-primary/10 border border-primary/20">
                  <p className="text-sm font-medium text-primary" data-testid="text-liveness-prompt">
                    {LIVENESS_PROMPTS[currentLivenessPrompt]}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Follow the prompts for liveness detection
                  </p>
                </div>
              )}

              {livenessChecked && (
                <div className="text-center p-3 rounded-md bg-green-100 dark:bg-green-900/30 border border-green-200 dark:border-green-800">
                  <p className="text-sm font-medium text-green-700 dark:text-green-400 flex items-center justify-center gap-2">
                    <Check className="h-4 w-4" />
                    Liveness check complete
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    You can now capture your photo
                  </p>
                </div>
              )}

              <Button
                onClick={onCapture}
                disabled={!isCameraReady || !livenessChecked}
                data-testid="button-capture-photo"
              >
                <Camera className="mr-2 h-4 w-4" />
                Capture Photo
              </Button>

              {cameraError && (
                <Button
                  variant="outline"
                  onClick={onRetryCamera}
                  data-testid="button-retry-camera"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Try Again
                </Button>
              )}
            </>
          ) : (
            <>
              <div className="relative w-64 h-64 rounded-full overflow-hidden border-4 border-green-500">
                <img
                  src={capturedImage}
                  alt="Captured selfie"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  data-testid="img-captured-selfie"
                />
                <div className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-1">
                  <Check className="h-4 w-4" />
                </div>
              </div>

              <p className="text-sm text-muted-foreground text-center">
                Photo captured successfully. Review and submit or retake.
              </p>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={onRetake}
                  data-testid="button-retake"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Retake
                </Button>
                <Button
                  onClick={onSubmit}
                  data-testid="button-submit-selfie"
                >
                  <Check className="mr-2 h-4 w-4" />
                  Submit
                </Button>
              </div>
            </>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </CardContent>
    </Card>
  );
}
