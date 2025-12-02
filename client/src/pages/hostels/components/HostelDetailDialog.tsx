import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  Phone,
  Star,
  Clock,
  BadgeCheck,
  ThumbsUp,
  ThumbsDown,
  ArrowRight,
  ImageIcon
} from "lucide-react";
import { ShareToFeedButton } from "@/components/features/ShareToFeed";
import { formatDistanceToNow } from "date-fns";
import type { Hostel, HostelReview, User } from "@shared/schema";
import type { HostelWithAgent, HostelWithReviews } from "../types";
import { AMENITIES, getAmenityIcon, formatResponseTime } from "../constants";

interface HostelReviewWithUser extends HostelReview {
  reviewer?: User;
}

interface HostelDetailData extends HostelWithAgent {
  reviews?: HostelReviewWithUser[];
  similarHostels?: Hostel[];
}

interface HostelDetailDialogProps {
  hostel: Hostel | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onViewSimilar?: (hostel: Hostel) => void;
}

export function HostelDetailDialog({ 
  hostel, 
  open, 
  onOpenChange,
  onViewSimilar,
}: HostelDetailDialogProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const { data: hostelData } = useQuery<HostelDetailData>({
    queryKey: ["/api/hostels", hostel?.id],
    enabled: !!hostel?.id && open,
  });

  const { data: similarHostels } = useQuery<Hostel[]>({
    queryKey: ["/api/hostels", { location: hostel?.location, exclude: hostel?.id }],
    enabled: !!hostel?.id && open,
  });

  if (!hostel) return null;

  const images = hostel.images || [];
  const price = parseFloat(hostel.price || "0");
  const agent = hostelData?.agent;
  const reviews = hostelData?.reviews || [];
  const avgRating = hostel.rating ? parseFloat(hostel.rating) : 0;
  const totalReviews = hostel.totalReviews || 0;
  const responseTime = hostel.avgResponseTime;
  const filteredSimilar = (similarHostels || []).filter(h => h.id !== hostel.id).slice(0, 3);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return "text-green-600";
    if (rating >= 3) return "text-yellow-600";
    return "text-orange-600";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] p-0">
        <ScrollArea className="max-h-[90vh]">
          <div className="p-6">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Home className="h-5 w-5" />
                {hostel.name || hostel.title}
                {hostel.isVerified && (
                  <BadgeCheck className="h-5 w-5 text-green-600" data-testid="badge-verified" />
                )}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {hostel.location}{hostel.address && ` - ${hostel.address}`}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 mt-4">
              {images.length > 0 ? (
                <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                  <img 
                    src={images[currentImageIndex]} 
                    alt={`${hostel.name || hostel.title} - Image ${currentImageIndex + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {images.length > 1 && (
                    <>
                      <Button 
                        size="icon" 
                        variant="secondary"
                        className="absolute left-2 top-1/2 -translate-y-1/2"
                        onClick={prevImage}
                        data-testid="button-prev-image"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="icon" 
                        variant="secondary"
                        className="absolute right-2 top-1/2 -translate-y-1/2"
                        onClick={nextImage}
                        data-testid="button-next-image"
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
              ) : (
                <div className="aspect-video rounded-lg bg-muted flex items-center justify-center">
                  <ImageIcon className="h-16 w-16 text-muted-foreground/30" />
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <Badge className="bg-primary/10 text-primary text-lg px-3 py-1" data-testid="badge-price">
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
                {hostel.status === "available" ? (
                  <Badge className="bg-green-500/10 text-green-600 dark:text-green-400">
                    Available
                  </Badge>
                ) : (
                  <Badge variant="secondary">
                    {hostel.status === "booked" ? "Booked" : "Maintenance"}
                  </Badge>
                )}
              </div>

              {avgRating > 0 && (
                <div className="flex items-center gap-2">
                  <div className={`flex items-center gap-1 ${getRatingColor(avgRating)}`}>
                    <Star className="h-4 w-4 fill-current" />
                    <span className="font-semibold">{avgRating.toFixed(1)}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    ({totalReviews} {totalReviews === 1 ? 'review' : 'reviews'})
                  </span>
                </div>
              )}

              {hostel.description && (
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm whitespace-pre-wrap">{hostel.description}</p>
                </div>
              )}

              {hostel.amenities && hostel.amenities.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm">Amenities</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {hostel.amenities.map((amenity) => {
                      const AmenityIcon = getAmenityIcon(amenity);
                      const amenityData = AMENITIES.find(a => a.value === amenity);
                      return (
                        <div 
                          key={amenity} 
                          className="flex items-center gap-2 p-2 rounded-md bg-muted/30"
                          data-testid={`amenity-${amenity}`}
                        >
                          <AmenityIcon className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{amenityData?.label || amenity}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <Separator />

              <div className="grid grid-cols-2 gap-4 text-sm">
                {responseTime && (
                  <div className="flex items-center gap-2 text-muted-foreground" data-testid="response-time">
                    <Clock className="h-4 w-4" />
                    <span>Responds in ~{formatResponseTime(responseTime)}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Eye className="h-4 w-4" />
                  <span>{hostel.viewsCount || 0} views</span>
                </div>
                {hostel.createdAt && (
                  <div className="flex items-center gap-2 text-muted-foreground col-span-2">
                    <span>Listed {formatDistanceToNow(new Date(hostel.createdAt), { addSuffix: true })}</span>
                  </div>
                )}
              </div>

              {agent && (
                <div className="p-4 rounded-lg border bg-card">
                  <h4 className="font-semibold text-sm mb-3">Landlord / Agent</h4>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={agent.profileImageUrl || undefined} alt={agent.firstName || ''} />
                      <AvatarFallback>
                        {agent.firstName?.[0]}{agent.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium">{agent.firstName} {agent.lastName}</p>
                      {agent.phoneNumber && (
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {agent.phoneNumber}
                        </p>
                      )}
                      {responseTime && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          <Clock className="h-3 w-3" />
                          Usually responds within {formatResponseTime(responseTime)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {reviews.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm">Tenant Reviews</h4>
                    <Badge variant="secondary" className="text-xs">
                      {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                    </Badge>
                  </div>
                  
                  <div className="space-y-3">
                    {reviews.slice(0, 3).map((review) => (
                      <Card key={review.id} className="p-3" data-testid={`review-${review.id}`}>
                        <div className="flex items-start gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={review.reviewer?.profileImageUrl || undefined} />
                            <AvatarFallback className="text-xs">
                              {review.reviewer?.firstName?.[0]}{review.reviewer?.lastName?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium">
                                {review.reviewer?.firstName || 'Anonymous'}
                              </span>
                              {review.isVerifiedTenant && (
                                <Badge variant="outline" className="text-xs gap-1">
                                  <BadgeCheck className="h-3 w-3" />
                                  Verified Tenant
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star 
                                  key={i}
                                  className={`h-3 w-3 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`}
                                />
                              ))}
                              <span className="text-xs text-muted-foreground ml-1">
                                {review.createdAt && formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
                              </span>
                            </div>
                            {review.comment && (
                              <p className="text-sm text-muted-foreground">{review.comment}</p>
                            )}
                            {review.pros && review.pros.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {review.pros.map((pro, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs text-green-600 gap-1">
                                    <ThumbsUp className="h-2 w-2" />
                                    {pro}
                                  </Badge>
                                ))}
                              </div>
                            )}
                            {review.cons && review.cons.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {review.cons.map((con, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs text-red-600 gap-1">
                                    <ThumbsDown className="h-2 w-2" />
                                    {con}
                                  </Badge>
                                ))}
                              </div>
                            )}
                            {review.landlordReply && (
                              <div className="mt-2 p-2 rounded bg-muted/50 text-xs">
                                <span className="font-medium">Landlord response:</span>
                                <p className="text-muted-foreground mt-1">{review.landlordReply}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {filteredSimilar.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm">Similar Hostels Nearby</h4>
                  <div className="grid gap-2">
                    {filteredSimilar.map((similar) => (
                      <Card 
                        key={similar.id} 
                        className="p-3 cursor-pointer transition-colors"
                        onClick={() => onViewSimilar?.(similar)}
                        data-testid={`similar-hostel-${similar.id}`}
                      >
                        <div className="flex items-center gap-3">
                          {similar.images && similar.images[0] ? (
                            <img 
                              src={similar.images[0]} 
                              alt={similar.name || ''} 
                              className="w-16 h-12 rounded object-cover"
                            />
                          ) : (
                            <div className="w-16 h-12 rounded bg-muted flex items-center justify-center">
                              <Home className="h-4 w-4 text-muted-foreground/50" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{similar.name}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {similar.location}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-primary">
                              {"\u20A6"}{parseFloat(similar.price || "0").toLocaleString()}
                            </p>
                            <p className="text-xs text-muted-foreground">/yr</p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <DialogFooter className="flex-col sm:flex-row gap-2 mt-6">
              <ShareToFeedButton
                content={{
                  id: hostel.id,
                  type: "hostel",
                  title: hostel.name || "Hostel",
                  description: hostel.description || undefined,
                  imageUrl: images[0] || undefined,
                  price: price,
                }}
                variant="outline"
                showLabel
              />
              {agent && (
                <Link href={`/messages/${agent.id}`} className="w-full sm:w-auto">
                  <Button className="w-full" data-testid="button-contact-agent">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Contact Agent
                  </Button>
                </Link>
              )}
            </DialogFooter>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
