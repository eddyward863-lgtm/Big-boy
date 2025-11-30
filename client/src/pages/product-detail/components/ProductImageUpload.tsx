import { Button } from "@/components/ui/button";
import { FormLabel } from "@/components/ui/form";
import { Upload, X } from "lucide-react";
import type { ImageUploadProps } from "../types";
import { MAX_IMAGES } from "../utils";

export function ProductImageUpload({
  previews,
  onUpload,
  onRemove,
  maxImages = MAX_IMAGES,
  currentCount,
}: ImageUploadProps) {
  return (
    <div>
      <FormLabel>Product Images</FormLabel>
      <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
        {previews.map((preview, index) => (
          <div key={index} className="relative aspect-square">
            <img
              src={preview}
              alt={`Preview ${index + 1}`}
              className="w-full h-full object-cover rounded-md"
              loading="lazy"
            />
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute top-1 right-1 h-6 w-6"
              onClick={() => onRemove(index)}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ))}
        {currentCount < maxImages && (
          <label className="aspect-square border-2 border-dashed border-muted-foreground/25 rounded-md flex flex-col items-center justify-center cursor-pointer hover-elevate">
            <Upload className="h-8 w-8 text-muted-foreground" />
            <span className="mt-2 text-sm text-muted-foreground">Upload</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={onUpload}
              data-testid="input-product-images"
            />
          </label>
        )}
      </div>
      <p className="text-sm text-muted-foreground mt-2">
        Upload up to {maxImages} images. First image will be the cover.
      </p>
    </div>
  );
}
