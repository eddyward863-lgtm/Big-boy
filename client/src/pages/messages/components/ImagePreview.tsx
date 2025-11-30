import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface ImagePreviewProps {
  filePreview: string;
  isUploading: boolean;
  onRemove: () => void;
}

export function ImagePreview({ filePreview, isUploading, onRemove }: ImagePreviewProps) {
  return (
    <div className="mb-3 relative inline-block" data-testid="container-file-preview">
      <img 
        src={filePreview} 
        alt="Preview" 
        className="max-h-24 max-w-[200px] rounded-lg object-cover border"
        loading="lazy"
      />
      <Button
        type="button"
        variant="destructive"
        size="icon"
        className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
        onClick={onRemove}
        data-testid="button-remove-attachment"
      >
        <X className="h-3 w-3" />
      </Button>
      {isUploading && (
        <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-lg">
          <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}
