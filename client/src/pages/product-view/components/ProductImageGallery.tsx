import { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { Lightbox, useLightbox } from "@/components/ui/lightbox";
import type { ProductImageGalleryProps } from "../types";

export function ProductImageGallery({
  images,
  title,
  currentIndex,
  onIndexChange,
}: ProductImageGalleryProps) {
  const [api, setApi] = useState<CarouselApi>();
  const safeImages = images && images.length > 0 ? images.slice(0, 10) : ["/placeholder-product.png"];
  const { isOpen, openLightbox, closeLightbox, images: lightboxImages, initialIndex } = useLightbox();
  
  const onSelect = useCallback(() => {
    if (!api) return;
    const selectedIndex = api.selectedScrollSnap();
    onIndexChange(selectedIndex);
  }, [api, onIndexChange]);

  useEffect(() => {
    if (!api) return;
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api, onSelect]);

  useEffect(() => {
    if (!api) return;
    if (api.selectedScrollSnap() !== currentIndex) {
      api.scrollTo(currentIndex);
    }
  }, [api, currentIndex]);

  const handleImageClick = (index: number) => {
    openLightbox(safeImages[index], safeImages, index);
  };

  const handleThumbnailClick = (index: number) => {
    onIndexChange(index);
    api?.scrollTo(index);
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Carousel
          opts={{
            loop: safeImages.length > 1,
            align: "start",
          }}
          setApi={setApi}
          className="w-full"
        >
          <CarouselContent>
            {safeImages.map((img, idx) => (
              <CarouselItem key={idx}>
                <div 
                  className="relative aspect-square md:aspect-auto md:min-h-[400px] max-h-[70vh] md:max-h-none overflow-hidden rounded-lg bg-muted cursor-pointer group"
                  onClick={() => handleImageClick(idx)}
                  data-testid={`gallery-image-${idx}`}
                >
                  <img
                    src={img}
                    alt={`${title} - Image ${idx + 1}`}
                    className="h-full w-full object-contain md:object-cover transition-transform duration-200 group-hover:scale-105"
                    loading={idx === 0 ? "eager" : "lazy"}
                    data-testid={idx === currentIndex ? "img-product-main" : undefined}
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 rounded-full p-3">
                      <ZoomIn className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          
          {safeImages.length > 1 && (
            <>
              <Button
                variant="secondary"
                size="icon"
                className="absolute left-2 top-1/2 -translate-y-1/2 z-10 shadow-md"
                onClick={(e) => {
                  e.stopPropagation();
                  api?.scrollPrev();
                }}
                data-testid="button-prev-image"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 shadow-md"
                onClick={(e) => {
                  e.stopPropagation();
                  api?.scrollNext();
                }}
                data-testid="button-next-image"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </>
          )}
        </Carousel>
        
        {safeImages.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10 md:hidden">
            {safeImages.map((_, idx) => (
              <button
                key={idx}
                onClick={() => handleThumbnailClick(idx)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  idx === currentIndex 
                    ? "bg-white" 
                    : "bg-white/50"
                }`}
                data-testid={`gallery-dot-${idx}`}
              />
            ))}
          </div>
        )}
      </div>
      
      {safeImages.length > 1 && (
        <div className="hidden md:grid grid-cols-5 lg:grid-cols-10 gap-2" data-testid="thumbnail-gallery">
          {safeImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => handleThumbnailClick(idx)}
              className={`aspect-square overflow-hidden rounded-md transition-all hover-elevate ${
                idx === currentIndex 
                  ? "ring-2 ring-primary ring-offset-2 ring-offset-background" 
                  : "opacity-70 hover:opacity-100"
              }`}
              data-testid={`thumbnail-${idx}`}
            >
              <img
                src={img}
                alt={`${title} thumbnail ${idx + 1}`}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}

      <Lightbox
        src={safeImages[currentIndex]}
        alt={title}
        isOpen={isOpen}
        onClose={closeLightbox}
        images={lightboxImages.length > 0 ? lightboxImages : safeImages}
        initialIndex={initialIndex}
      />
    </div>
  );
}
