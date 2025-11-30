import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface FormActionsProps {
  isPending: boolean;
  isEditMode: boolean;
  onCancel: () => void;
}

export function FormActions({ isPending, isEditMode, onCancel }: FormActionsProps) {
  return (
    <div className="flex gap-4">
      <Button
        type="submit"
        disabled={isPending}
        className="flex-1"
        data-testid="button-submit-product"
      >
        {isPending && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        )}
        {isEditMode ? "Update Listing" : "Create Listing"}
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
        data-testid="button-cancel"
      >
        Cancel
      </Button>
    </div>
  );
}
