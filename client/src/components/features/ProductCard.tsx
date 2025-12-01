import { Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Eye, MessageSquare, Loader2, User, Heart, ImageOff, School, Scale } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Product, Watchlist, UserSettings } from "@shared/schema";
import { useState } from "react";
import { SellerLocationBadge, DistanceBadge } from "@/components/features/LocationBadge";
import { getSellerLocationName } from "@/lib/geolocation";
import { VerificationBadge, getUserBadgeType } from "@/components/features/VerificationBadge";
import { getDistanceInKm, EKSU_CAMPUS, isNearCampus } from "@/lib/distance";
import { useComparison } from "@/contexts/ComparisonContext";

interface SellerSettings {
  latitude: string | null;
  longitude: string | null;
  locationVisible: boolean | null;
}

interface UserSettingsWithLocation extends UserSettings {
  locationVisible?: boolean | null;
  latitude?: string | null;
  longitude?: string | null;
}

interface Seller {
  firstName?: string;
  isVerified?: boolean;
  isSeller?: boolean;
  isOfficial?: boolean;
  isAdmin?: boolean;
  role?: string;
  id?: string;
  profileImageUrl?: string;
}

interface ProductCardProps {
  product: Product & { 
    seller?: Seller;
    sellerSettings?: SellerSettings | null;
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { addToComparison, removeFromComparison, isInComparison, canAddMore } = useComparison();
  const inComparison = isInComparison(product?.id || '');

  const { data: wishlistItems = [] } = useQuery<Watchlist[]>({
    queryKey: ["/api/watchlist"],
    enabled: isAuthenticated,
  });

  const { data: userSettings } = useQuery<UserSettingsWithLocation>({
    queryKey: ["/api/settings"],
    enabled: isAuthenticated,
  });

  // Determine if we can show distance and location
  const canShowDistance = !!(isAuthenticated && 
    (userSettings?.locationVisible ?? false) && 
    (product.sellerSettings?.locationVisible ?? false));

  // Get seller's mapped location name from GPS coordinates
  const sellerLocationName = product.sellerSettings?.locationVisible && product.sellerSettings?.latitude && product.sellerSettings?.longitude
    ? getSellerLocationName(product.sellerSettings.latitude, product.sellerSettings.longitude)
    : null;

  // Check if seller is near campus (within 2km)
  const distanceFromCampus = product.sellerSettings?.locationVisible && product.sellerSettings?.latitude && product.sellerSettings?.longitude
    ? getDistanceInKm(
        EKSU_CAMPUS.latitude,
        EKSU_CAMPUS.longitude,
        product.sellerSettings.latitude,
        product.sellerSettings.longitude
      )
    : null;
  
  const isSellerNearCampus = distanceFromCampus !== null && isNearCampus(distanceFromCampus);

  const isInWishlist = wishlistItems.some(item => item.productId === product?.id);

  const addToWishlistMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/watchlist", { productId: product.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/watchlist"] });
      toast({
        title: "Added to Wishlist",
        description: `${product.title} has been added to your wishlist`,
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to add to wishlist",
      });
    },
  });

  const removeFromWishlistMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/watchlist/${product.id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/watchlist"] });
      toast({
        title: "Removed from Wishlist",
        description: `${product.title} has been removed from your wishlist`,
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to remove from wishlist",
      });
    },
  });

  if (!product) return null;

  const handleSellerClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const sellerId = product.sellerId || product.seller?.id;
    if (sellerId) {
      setLocation(`/profile/${sellerId}`);
    }
  };

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast({
        variant: "destructive",
        title: "Login Required",
        description: "Please log in to add items to your wishlist",
      });
      return;
    }

    if (isInWishlist) {
      removeFromWishlistMutation.mutate();
    } else {
      addToWishlistMutation.mutate();
    }
  };

  const handleCompareToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (inComparison) {
      removeFromComparison(product.id);
    } else {
      addToComparison(product);
    }
  };
  
  const images = product.images || [];
  const imageUrl = images[0] || "/placeholder-product.png";
  const priceValue = product.price;
  const price = typeof priceValue === 'number' ? priceValue : parseFloat(priceValue as string) || 0;
  const originalPriceValue = product.originalPrice;
  const originalPrice = originalPriceValue ? (typeof originalPriceValue === 'number' ? originalPriceValue : parseFloat(originalPriceValue as string) || 0) : null;
  const isOnSale = product.isOnSale && originalPrice && originalPrice > price;
  const discountPercent = isOnSale ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  const isWishlistLoading = addToWishlistMutation.isPending || removeFromWishlistMutation.isPending;
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  return (
    <Link href={`/products/${product.id}`}>
      <Card className="group overflow-hidden hover-elevate active-elevate-2 cursor-pointer h-full">
        <div className="aspect-square relative overflow-hidden bg-muted">
          {!imageLoaded && !imageError && (
            <Skeleton className="absolute inset-0 w-full h-full" />
          )}
          {imageError ? (
            <div className="absolute inset-0 flex items-center justify-center bg-muted">
              <ImageOff className="h-8 w-8 text-muted-foreground" />
            </div>
          ) : (
            <img
              src={imageUrl}
              alt={product.title}
              className={`h-full w-full object-cover transition-all duration-300 group-hover:scale-105 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              data-testid={`img-product-${product.id}`}
            />
          )}
          <div className="absolute top-2 right-2 flex flex-col gap-1 z-10">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleWishlistToggle}
              disabled={isWishlistLoading}
              className="bg-background/80 backdrop-blur-sm"
              data-testid={`button-wishlist-toggle-${product.id}`}
            >
              {isWishlistLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Heart 
                  className={`h-4 w-4 transition-colors ${
                    isInWishlist 
                      ? "fill-red-500 text-red-500" 
                      : "text-muted-foreground"
                  }`} 
                />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCompareToggle}
              disabled={!inComparison && !canAddMore}
              className="bg-background/80 backdrop-blur-sm"
              title={inComparison ? "Remove from comparison" : canAddMore ? "Add to comparison" : "Comparison limit reached"}
              data-testid={`button-compare-toggle-${product.id}`}
            >
              <Scale 
                className={`h-4 w-4 transition-colors ${
                  inComparison 
                    ? "fill-blue-500 text-blue-500" 
                    : "text-muted-foreground"
                }`} 
              />
            </Button>
          </div>
          {isOnSale && (
            <Badge className="absolute top-2 left-2 bg-red-500 text-white z-10" data-testid={`badge-sale-${product.id}`}>
              SALE -{discountPercent}%
            </Badge>
          )}
          {product.isBoosted && !isOnSale && (
            <Badge className="absolute top-2 left-2 bg-yellow-500 text-white z-10">
              Featured
            </Badge>
          )}
          {product.condition && !product.isBoosted && !isOnSale && (
            <Badge variant="secondary" className="absolute top-2 left-2 z-10">
              {product.condition}
            </Badge>
          )}
          {isSellerNearCampus && (
            <Badge 
              variant="secondary" 
              className="absolute bottom-2 left-2 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 z-10 gap-0.5"
              data-testid={`badge-near-campus-${product.id}`}
            >
              <School className="h-3 w-3" />
              Near Campus
            </Badge>
          )}
        </div>
        <CardContent className="p-3">
          <h3 className="font-semibold line-clamp-2 text-sm mb-1.5" data-testid={`text-product-title-${product.id}`}>
            {product.title}
          </h3>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex flex-col">
              <p className={`text-lg font-bold ${isOnSale ? "text-red-500 dark:text-red-400" : "text-foreground"}`} data-testid={`text-product-price-${product.id}`}>
                ₦{price.toLocaleString()}
              </p>
              {isOnSale && originalPrice && (
                <p className="text-xs text-muted-foreground line-through" data-testid={`text-product-original-price-${product.id}`}>
                  ₦{originalPrice.toLocaleString()}
                </p>
              )}
            </div>
            <Button
              variant="outline"
              size="icon"
              disabled={!product.isAvailable}
              data-testid={`button-contact-seller-${product.id}`}
              title="Contact Seller"
            >
              <MessageSquare className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground mb-1.5">
            {/* Show GPS-based location badge if available */}
            {product.sellerSettings?.locationVisible && product.sellerSettings?.latitude && product.sellerSettings?.longitude ? (
              <SellerLocationBadge
                sellerLat={product.sellerSettings.latitude}
                sellerLng={product.sellerSettings.longitude}
                userLat={canShowDistance ? userSettings?.latitude : undefined}
                userLng={canShowDistance ? userSettings?.longitude : undefined}
                showDistance={canShowDistance}
              />
            ) : (
              /* Fallback to text-based location */
              product.location && (
                <div className="flex items-center gap-0.5">
                  <MapPin className="h-3 w-3" />
                  <span className="truncate max-w-[80px]">{product.location}</span>
                </div>
              )
            )}
            {/* Show distance badge separately if we have GPS but no seller location */}
            {canShowDistance && !product.sellerSettings?.latitude && userSettings?.latitude && (
              <DistanceBadge
                userLat={userSettings.latitude}
                userLng={userSettings.longitude}
                sellerLat={null}
                sellerLng={null}
              />
            )}
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
              <span>{product.views || 0} views</span>
            </div>
            {(product.sellerId || product.seller?.id) && (
              <button
                onClick={handleSellerClick}
                className="flex items-center gap-1 hover-elevate active-elevate-2 rounded px-1.5 py-0.5 transition-all"
                data-testid={`link-seller-profile-${product.id}`}
              >
                <User className="h-3 w-3" />
                <span className="text-xs">
                  {product.seller?.firstName || "Seller"}
                </span>
                {(() => {
                  const badgeType = product.seller ? getUserBadgeType({
                    isVerified: product.seller.isVerified,
                    isSeller: product.seller.isSeller,
                    isOfficial: product.seller.isOfficial,
                    isAdmin: product.seller.isAdmin,
                    role: product.seller.role,
                  }) : null;
                  return badgeType ? (
                    <VerificationBadge type={badgeType} size="sm" />
                  ) : null;
                })()}
              </button>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
