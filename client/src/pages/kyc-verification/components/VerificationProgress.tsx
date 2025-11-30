import { Progress } from "@/components/ui/progress";
import { KYC_STEP_LABELS } from "../constants";
import { getProgressValue } from "../utils";
import type { KycStep } from "../types";

interface VerificationProgressProps {
  step: KycStep;
}

export function VerificationProgress({ step }: VerificationProgressProps) {
  return (
    <div className="mb-6">
      <Progress value={getProgressValue(step)} className="h-2" />
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        {KYC_STEP_LABELS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    </div>
  );
}
