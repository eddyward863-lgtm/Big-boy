import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Info, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { MediaWithDetails } from "../types";

interface FeaturedCarouselProps {
  items: MediaWithDetails[];
}

export function FeaturedCarousel({ items }: FeaturedCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying || items.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, items.length]);

  if (!items.length) return null;

  const current = items[currentIndex];

  const goToNext = () => {
    setIsAutoPlaying(false);
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  const goToPrev = () => {
    setIsAutoPlaying(false);
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  return (
    <div 
      className="relative w-full h-[400px] md:h-[500px] rounded-xl overflow-hidden group"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0"
        >
          <img
            src={current.bannerUrl || current.coverUrl || undefined}
            alt={current.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 flex items-center">
        <div className="container mx-auto px-6 md:px-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="max-w-xl space-y-4"
            >
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className="bg-primary text-primary-foreground">
                  {current.type.charAt(0).toUpperCase() + current.type.slice(1)}
                </Badge>
                {current.quality && (
                  <Badge variant="secondary">{current.quality}</Badge>
                )}
                {current.rating && Number(current.rating) > 0 && (
                  <Badge variant="outline" className="gap-1 text-yellow-500 border-yellow-500/50">
                    <Star className="h-3 w-3 fill-current" />
                    {Number(current.rating).toFixed(1)}
                  </Badge>
                )}
              </div>

              <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight">
                {current.title}
              </h1>

              <p className="text-sm md:text-base text-gray-300 line-clamp-2">
                {current.description}
              </p>

              <div className="flex items-center gap-2 text-sm text-gray-400">
                {current.releaseYear && <span>{current.releaseYear}</span>}
                {current.duration && <span>{current.duration} min</span>}
                {current.genres && current.genres.length > 0 && (
                  <span>{current.genres.slice(0, 3).join(" / ")}</span>
                )}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <Link href={`/entertainment/${current.slug}`}>
                  <Button size="lg" className="gap-2" data-testid="button-watch-featured">
                    <Play className="h-5 w-5 fill-current" />
                    Watch Now
                  </Button>
                </Link>
                <Link href={`/entertainment/${current.slug}`}>
                  <Button size="lg" variant="outline" className="gap-2 bg-white/10 border-white/20 text-white hover:bg-white/20">
                    <Info className="h-5 w-5" />
                    Details
                  </Button>
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {items.length > 1 && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={goToPrev}
            data-testid="button-prev-featured"
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={goToNext}
            data-testid="button-next-featured"
          >
            <ChevronRight className="h-6 w-6" />
          </Button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
            {items.map((_, index) => (
              <button
                key={index}
                onClick={() => { setIsAutoPlaying(false); setCurrentIndex(index); }}
                className={`h-2 rounded-full transition-all ${
                  index === currentIndex ? "w-8 bg-primary" : "w-2 bg-white/50"
                }`}
                data-testid={`button-dot-${index}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
