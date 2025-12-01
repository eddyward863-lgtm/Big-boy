import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { 
  Scale, 
  X, 
  MapPin, 
  Bed, 
  Bath, 
  Navigation,
  Droplets,
  Zap,
  Wifi,
  ShieldCheck,
  Car,
  UtensilsCrossed,
  Waves,
  BadgeCheck
} from "lucide-react";
import type { Hostel } from "@shared/schema";
import { AMENITIES } from "../constants";

interface CompareDrawerProps {
  selectedHostels: Hostel[];
  onRemove: (hostelId: number) => void;
  onClear: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const amenityIcons: Record<string, any> = {
  water: Droplets,
  electricity: Zap,
  wifi: Wifi,
  security: ShieldCheck,
  parking: Car,
  kitchen: UtensilsCrossed,
  bathroom: Waves,
};

export function CompareDrawer({ 
  selectedHostels, 
  onRemove, 
  onClear, 
  open, 
  onOpenChange 
}: CompareDrawerProps) {
  if (selectedHostels.length === 0) return null;

  return (
    <>
      <div 
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50"
        data-testid="compare-bar"
      >
        <Card className="shadow-lg">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4" />
              <span className="text-sm font-medium">
                {selectedHostels.length} hostel{selectedHostels.length > 1 ? 's' : ''} selected
              </span>
            </div>
            <div className="flex gap-2">
              {selectedHostels.map((hostel) => (
                <Badge 
                  key={hostel.id} 
                  variant="secondary" 
                  className="gap-1"
                  data-testid={`badge-compare-item-${hostel.id}`}
                >
                  {(hostel.name || hostel.title).slice(0, 15)}...
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-4 w-4 ml-1"
                    onClick={() => onRemove(hostel.id)}
                    data-testid={`button-remove-compare-${hostel.id}`}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={onClear}
                data-testid="button-clear-compare"
              >
                Clear
              </Button>
              <Button 
                size="sm"
                onClick={() => onOpenChange(true)}
                disabled={selectedHostels.length < 2}
                data-testid="button-compare-now"
              >
                Compare Now
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="bottom" className="h-[80vh] overflow-auto">
          <SheetHeader className="pb-4">
            <SheetTitle className="flex items-center gap-2" data-testid="compare-title">
              <Scale className="h-5 w-5" />
              Compare Hostels ({selectedHostels.length})
            </SheetTitle>
          </SheetHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedHostels.map((hostel) => (
              <Card key={hostel.id} data-testid={`compare-card-${hostel.id}`}>
                <CardHeader className="relative p-0">
                  {hostel.images && hostel.images[0] ? (
                    <img 
                      src={hostel.images[0]} 
                      alt={hostel.name || hostel.title}
                      className="w-full h-40 object-cover rounded-t-lg"
                    />
                  ) : (
                    <div className="w-full h-40 bg-muted rounded-t-lg flex items-center justify-center">
                      <span className="text-muted-foreground">No image</span>
                    </div>
                  )}
                  <Button
                    variant="secondary"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={() => onRemove(hostel.id)}
                    data-testid={`button-remove-card-${hostel.id}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  {hostel.isVerified && (
                    <Badge className="absolute top-2 left-2 bg-green-500 text-white gap-1">
                      <BadgeCheck className="h-3 w-3" />
                      Verified
                    </Badge>
                  )}
                </CardHeader>
                <CardContent className="p-4 space-y-3">
                  <div>
                    <h3 className="font-semibold text-lg" data-testid={`compare-title-${hostel.id}`}>
                      {hostel.name || hostel.title}
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      <span>{hostel.location}</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Price</span>
                      <span className="font-semibold" data-testid={`compare-price-${hostel.id}`}>
                        {"\u20A6"}{parseFloat(hostel.price || "0").toLocaleString()}/yr
                      </span>
                    </div>

                    {hostel.distanceFromCampus && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <Navigation className="h-3 w-3" />
                          Distance
                        </span>
                        <span className="font-medium" data-testid={`compare-distance-${hostel.id}`}>
                          {hostel.distanceFromCampus}km
                        </span>
                      </div>
                    )}

                    {hostel.bedrooms && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <Bed className="h-3 w-3" />
                          Bedrooms
                        </span>
                        <span className="font-medium" data-testid={`compare-beds-${hostel.id}`}>
                          {hostel.bedrooms}
                        </span>
                      </div>
                    )}

                    {hostel.bathrooms && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <Bath className="h-3 w-3" />
                          Bathrooms
                        </span>
                        <span className="font-medium" data-testid={`compare-baths-${hostel.id}`}>
                          {hostel.bathrooms}
                        </span>
                      </div>
                    )}

                    {hostel.roomType && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Room Type</span>
                        <span className="font-medium" data-testid={`compare-room-type-${hostel.id}`}>
                          {hostel.roomType}
                        </span>
                      </div>
                    )}
                  </div>

                  <Separator />

                  <div>
                    <span className="text-sm font-medium">Amenities</span>
                    {hostel.amenities && hostel.amenities.length > 0 ? (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {hostel.amenities.map((amenity) => {
                          const amenityInfo = AMENITIES.find(a => a.value === amenity);
                          const Icon = amenityIcons[amenity] || ShieldCheck;
                          return (
                            <Badge 
                              key={amenity} 
                              variant="outline" 
                              className="text-xs gap-1"
                              data-testid={`compare-amenity-${hostel.id}-${amenity}`}
                            >
                              <Icon className="h-3 w-3" />
                              {amenityInfo?.label || amenity}
                            </Badge>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground mt-1">No amenities listed</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
