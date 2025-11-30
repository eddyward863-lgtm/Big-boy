import { Progress } from "@/components/ui/progress";
import type { KycStep } from "../types";
import { getProgressValue } from "../utils";

interface KycProgressBarProps {
  step: KycStep;
}

export function KycProgressBar({ step }: KycProgressBarProps) {
  return (
    <div className="mb-6">
      <Progress value={getProgressValue(step)} className="h-2" />
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>Start</span>
        <span>Payment</span>
        <span>NIN</span>
        <span>Selfie</span>
        <span>Done</span>
      </div>
    </div>
  );
}
