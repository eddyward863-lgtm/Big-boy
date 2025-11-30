import type { KycStep } from "./types";
import { STEP_PROGRESS_VALUES } from "./constants";

export function getProgressValue(step: KycStep): number {
  return STEP_PROGRESS_VALUES[step] ?? 0;
}

export function getCameraErrorMessage(error: unknown): string {
  if (error instanceof DOMException) {
    switch (error.name) {
      case "NotAllowedError":
        return "Camera access was denied. Please allow camera access in your browser settings and try again.";
      case "NotFoundError":
        return "No camera found. Please connect a camera and try again.";
      case "NotReadableError":
        return "Camera is in use by another application. Please close other apps using the camera and try again.";
      default:
        return "Failed to access camera. Please try again.";
    }
  }
  return "An unexpected error occurred while accessing the camera.";
}
