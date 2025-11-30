import type { KycStep } from "./types";

export function getProgressValue(step: KycStep): number {
  const progressMap: Record<KycStep, number> = {
    info: 0,
    payment: 25,
    nin: 50,
    selfie: 75,
    processing: 90,
    result: 100,
  };
  return progressMap[step];
}

export function formatConfidenceScore(score: string | null | undefined): string {
  if (!score) return "N/A";
  return `${parseFloat(score).toFixed(1)}%`;
}

export function validateSelfieFile(file: File, maxSizeBytes: number): string | null {
  if (file.size > maxSizeBytes) {
    return `Please upload an image smaller than ${maxSizeBytes / (1024 * 1024)}MB`;
  }
  return null;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
