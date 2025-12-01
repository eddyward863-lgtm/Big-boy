import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  MapPin, 
  Bed, 
  Bath, 
  Eye, 
  ChevronLeft, 
  ChevronRight, 
  ImageIcon,
  BadgeCheck,
  Navigation
} from "lucide-react";
import type { Hostel } from "@shared/schema";
import { AMENITIES } from "../constants";

interface HostelCardProps {
  hostel: Hostel;
  onView: (hostel: Hostel) => void;
  isSelected?: boolean;
  onToggleCompare?: (hostel: Hostel) => void;
  canCompare?: boolean;
}

export function HostelCard({ 
  hostel, 
  onView, 
  isSelected = false,
  onToggleCompare,
  canCompare = true 
}: HostelCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const images = hostel.images || [];
  const hasImages = images.length > 0;
  const price = parseFloat(hostel.price || "0");
  const distance = hostel.distanceFromCampus ? parseFloat(hostel.distanceFromCampus) : null;
  
  const handleCompareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleCompare) {
      onToggleCompare(hostel);
    }
  };

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <Card 
        className="overflow-visible cursor-pointer transition-all duration-200" 
        onClick={() => onView(hostel)}
        data-testid={`card-hostel-${hostel.id}`}
      >
        <div className="relative aspect-[4/3] bg-muted rounded-t-lg overflow-hidden">
          {hasImages ? (
            <>
              <img 
                src={images[currentImageIndex]} 
                alt={hostel.title}
                className="w-full h-full object-cover"
              />
              {images.length > 1 && (
                <>
                  <Button 
                    size="icon" 
                    variant="secondary"
                    className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7"
                    onClick={prevImage}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button 
                    size="icon" 
                    variant="secondary"
                    className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7"
                    onClick={nextImage}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                    {images.map((_, idx) => (
                      <div 
                        key={idx}
                        className={`w-1.5 h-1.5 rounded-full ${idx === currentImageIndex ? 'bg-white' : 'bg-white/50'}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ImageIcon className="h-12 w-12 text-muted-foreground/50" />
            </div>
          )}
          <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
            {distance !== null && (
              <Badge className="bg-blue-500/90 text-white gap-1" data-testid={`badge-distance-${hostel.id}`}>
                <Navigation className="h-3 w-3" />
                {distance}km
              </Badge>
            )}
          </div>
          <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
            <Badge className="bg-background/90 text-foreground">
              {"\u20A6"}{price.toLocaleString()}/yr
            </Badge>
            {hostel.isVerified && (
              <Badge className="bg-green-500/90 text-white gap-1" data-testid={`badge-verified-${hostel.id}`}>
                <BadgeCheck className="h-3 w-3" />
                Verified
              </Badge>
            )}
          </div>
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold text-sm truncate" data-testid={`text-title-${hostel.id}`}>
            {hostel.name || hostel.title}
          </h3>
          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
            <MapPin className="h-3 w-3" />
            <span className="truncate">{hostel.location}</span>
          </div>
          
          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
            {hostel.bedrooms && (
              <span className="flex items-center gap-1">
                <Bed className="h-3 w-3" />
                {hostel.bedrooms} {hostel.bedrooms === 1 ? 'Bed' : 'Beds'}
              </span>
            )}
            {hostel.bathrooms && (
              <span className="flex items-center gap-1">
                <Bath className="h-3 w-3" />
                {hostel.bathrooms} {hostel.bathrooms === 1 ? 'Bath' : 'Baths'}
              </span>
            )}
            <span className="flex items-center gap-1 ml-auto">
              <Eye className="h-3 w-3" />
              {hostel.viewsCount || 0}
            </span>
          </div>

          {hostel.amenities && hostel.amenities.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {hostel.amenities.slice(0, 3).map((amenity) => (
                <Badge key={amenity} variant="outline" className="text-xs">
                  {AMENITIES.find(a => a.value === amenity)?.label || amenity}
                </Badge>
              ))}
              {hostel.amenities.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{hostel.amenities.length - 3} more
                </Badge>
              )}
            </div>
          )}

          {onToggleCompare && (
            <div 
              className="flex items-center gap-2 mt-3 pt-3 border-t"
              onClick={handleCompareClick}
            >
              <Checkbox
                id={`compare-${hostel.id}`}
                checked={isSelected}
                disabled={!canCompare && !isSelected}
                data-testid={`checkbox-compare-${hostel.id}`}
              />
              <label 
                htmlFor={`compare-${hostel.id}`}
                className={`text-xs cursor-pointer ${!canCompare && !isSelected ? 'text-muted-foreground' : ''}`}
              >
                {isSelected ? 'Selected for comparison' : canCompare ? 'Compare' : 'Max 3 selected'}
              </label>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
