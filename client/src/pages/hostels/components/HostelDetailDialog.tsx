import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  Home, 
  MapPin, 
  Bed, 
  Bath, 
  Eye, 
  ChevronLeft, 
  ChevronRight, 
  MessageCircle,
  Phone 
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Hostel } from "@shared/schema";
import type { HostelWithAgent } from "../types";
import { AMENITIES, getAmenityIcon } from "../constants";

interface HostelDetailDialogProps {
  hostel: Hostel | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function HostelDetailDialog({ 
  hostel, 
  open, 
  onOpenChange,
}: HostelDetailDialogProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const { data: hostelWithAgent } = useQuery<HostelWithAgent>({
    queryKey: ["/api/hostels", hostel?.id],
    enabled: !!hostel?.id && open,
  });

  if (!hostel) return null;

  const images = hostel.images || [];
  const price = parseFloat(hostel.price || "0");
  const agentFee = parseFloat(hostel.agentFee || "0");
  const agent = hostelWithAgent?.agent;

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Home className="h-5 w-5" />
            {hostel.title}
          </DialogTitle>
          <DialogDescription className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {hostel.location}{hostel.address && ` - ${hostel.address}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {images.length > 0 && (
            <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
              <img 
                src={images[currentImageIndex]} 
                alt={`${hostel.title} - Image ${currentImageIndex + 1}`}
                className="w-full h-full object-cover"
              />
              {images.length > 1 && (
                <>
                  <Button 
                    size="icon" 
                    variant="secondary"
                    className="absolute left-2 top-1/2 -translate-y-1/2"
                    onClick={prevImage}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button 
                    size="icon" 
                    variant="secondary"
                    className="absolute right-2 top-1/2 -translate-y-1/2"
                    onClick={nextImage}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                    {images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentImageIndex(idx)}
                        className={`w-2 h-2 rounded-full transition-colors ${idx === currentImageIndex ? 'bg-white' : 'bg-white/50'}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <Badge className="bg-primary/10 text-primary text-lg px-3 py-1">
              {"\u20A6"}{price.toLocaleString()}/yr
            </Badge>
            {hostel.bedrooms && (
              <Badge variant="outline" className="gap-1">
                <Bed className="h-3 w-3" />
                {hostel.bedrooms} {hostel.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}
              </Badge>
            )}
            {hostel.bathrooms && (
              <Badge variant="outline" className="gap-1">
                <Bath className="h-3 w-3" />
                {hostel.bathrooms} {hostel.bathrooms === 1 ? 'Bathroom' : 'Bathrooms'}
              </Badge>
            )}
            {hostel.distanceFromCampus && (
              <Badge variant="outline" className="gap-1">
                <MapPin className="h-3 w-3" />
                {hostel.distanceFromCampus}km from campus
              </Badge>
            )}
            {hostel.isAvailable ? (
              <Badge className="bg-green-500/10 text-green-600 dark:text-green-400">
                Available
              </Badge>
            ) : (
              <Badge variant="secondary">
                Not Available
              </Badge>
            )}
          </div>

          <div className="p-4 rounded-lg bg-muted/50">
            <p className="text-sm whitespace-pre-wrap">{hostel.description}</p>
          </div>

          {hostel.amenities && hostel.amenities.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Amenities</h4>
              <div className="flex flex-wrap gap-2">
                {hostel.amenities.map((amenity) => {
                  const AmenityIcon = getAmenityIcon(amenity);
                  return (
                    <Badge key={amenity} variant="outline" className="gap-1">
                      <AmenityIcon className="h-3 w-3" />
                      {AMENITIES.find(a => a.value === amenity)?.label || amenity}
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm">
            {agentFee > 0 && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <span>Agent Fee:</span>
                <span className="font-medium text-foreground">{"\u20A6"}{agentFee.toLocaleString()}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-muted-foreground">
              <Eye className="h-4 w-4" />
              <span>{hostel.views || 0} views</span>
            </div>
            {hostel.createdAt && (
              <div className="flex items-center gap-2 text-muted-foreground col-span-2">
                <span>Listed {formatDistanceToNow(new Date(hostel.createdAt), { addSuffix: true })}</span>
              </div>
            )}
          </div>

          {agent && (
            <div className="p-4 rounded-lg border bg-card">
              <h4 className="font-medium text-sm mb-3">Agent / Landlord</h4>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                  {agent.profileImageUrl ? (
                    <img src={agent.profileImageUrl} alt={agent.firstName || ''} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <span className="text-lg font-semibold">
                      {agent.firstName?.[0]}{agent.lastName?.[0]}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{agent.firstName} {agent.lastName}</p>
                  {agent.phoneNumber && (
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {agent.phoneNumber}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {agent && (
            <Link href={`/messages/${agent.id}`} className="w-full sm:w-auto">
              <Button className="w-full" data-testid="button-contact-agent">
                <MessageCircle className="mr-2 h-4 w-4" />
                Contact Agent
              </Button>
            </Link>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
