import { useCallback, useRef, useState, useEffect } from "react";
import { getCameraErrorMessage } from "../utils";
import { LIVENESS_PROMPTS } from "../constants";
import type { KycStep } from "../types";

interface UseKycCameraOptions {
  step: KycStep;
  capturedImage: string | null;
}

interface UseKycCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  isCameraReady: boolean;
  cameraError: string | null;
  currentLivenessPrompt: number;
  livenessChecked: boolean;
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  capturePhoto: () => string | null;
  retakePhoto: () => void;
}

export function useKycCamera({ step, capturedImage }: UseKycCameraOptions): UseKycCameraReturn {
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [currentLivenessPrompt, setCurrentLivenessPrompt] = useState(0);
  const [livenessChecked, setLivenessChecked] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    setIsCameraReady(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setIsCameraReady(true);
        };
      }
    } catch (error) {
      console.error("Camera access error:", error);
      setCameraError(getCameraErrorMessage(error));
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraReady(false);
  }, []);

  const capturePhoto = useCallback((): string | null => {
    if (!videoRef.current || !canvasRef.current) return null;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (!context) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageDataUrl = canvas.toDataURL("image/jpeg", 0.8);
    stopCamera();
    
    return imageDataUrl;
  }, [stopCamera]);

  const retakePhoto = useCallback(() => {
    setLivenessChecked(false);
    setCurrentLivenessPrompt(0);
    startCamera();
  }, [startCamera]);

  useEffect(() => {
    if (step === 4 && !capturedImage) {
      startCamera();
    }

    return () => {
      if (step !== 4) {
        stopCamera();
      }
    };
  }, [step, capturedImage, startCamera, stopCamera]);

  useEffect(() => {
    if (step === 4 && isCameraReady && !capturedImage && !livenessChecked) {
      const interval = setInterval(() => {
        setCurrentLivenessPrompt((prev) => {
          const next = prev + 1;
          if (next >= LIVENESS_PROMPTS.length) {
            setLivenessChecked(true);
            clearInterval(interval);
            return prev;
          }
          return next;
        });
      }, 2500);

      return () => clearInterval(interval);
    }
  }, [step, isCameraReady, capturedImage, livenessChecked]);

  return {
    videoRef,
    canvasRef,
    isCameraReady,
    cameraError,
    currentLivenessPrompt,
    livenessChecked,
    startCamera,
    stopCamera,
    capturePhoto,
    retakePhoto,
  };
}
