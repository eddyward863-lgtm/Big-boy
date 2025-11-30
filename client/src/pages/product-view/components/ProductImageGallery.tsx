import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductImageGalleryProps } from "../types";

export function ProductImageGallery({
  images,
  title,
  currentIndex,
  onIndexChange,
}: ProductImageGalleryProps) {
  const safeImages = images && images.length > 0 ? images : ["/placeholder-product.png"];
  
  const nextImage = () => {
    onIndexChange((currentIndex + 1) % safeImages.length);
  };

  const prevImage = () => {
    onIndexChange((currentIndex - 1 + safeImages.length) % safeImages.length);
  };

  return (
    <div>
      <div className="relative aspect-square md:aspect-auto md:min-h-[400px] max-h-[70vh] md:max-h-none overflow-hidden rounded-lg bg-muted">
        <img
          src={safeImages[currentIndex]}
          alt={title}
          className="h-full w-full object-contain md:object-cover"
          loading="lazy"
          data-testid="img-product-main"
        />
        {safeImages.length > 1 && (
          <>
            <Button
              variant="secondary"
              size="icon"
              className="absolute left-2 top-1/2 -translate-y-1/2"
              onClick={prevImage}
              data-testid="button-prev-image"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="absolute right-2 top-1/2 -translate-y-1/2"
              onClick={nextImage}
              data-testid="button-next-image"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
      {safeImages.length > 1 && (
        <div className="mt-4 grid grid-cols-5 gap-2">
          {safeImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => onIndexChange(idx)}
              className={`aspect-square overflow-hidden rounded-md ${
                idx === currentIndex ? "ring-2 ring-primary" : ""
              }`}
            >
              <img
                src={img}
                alt={`${title} ${idx + 1}`}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
