import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Heart, Share2, Check, Loader2 } from "lucide-react";
import type { ProductInfoProps } from "../types";

export function ProductInfo({
  product,
  isOnSale,
  price,
  originalPrice,
  discountPercent,
  distanceDisplay,
  isInWishlist,
  isOwner,
  showCopied,
  onShare,
  onWishlistToggle,
  isWishlistPending,
}: ProductInfoProps) {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-start justify-between mb-2 gap-2">
          <h1 className="text-3xl font-bold" data-testid="text-product-title">
            {product.title}
          </h1>
          <div className="flex gap-1 flex-shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={onShare}
              data-testid="button-share"
            >
              {showCopied ? (
                <Check className="h-5 w-5 text-green-500" />
              ) : (
                <Share2 className="h-5 w-5" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onWishlistToggle}
              disabled={isOwner || isWishlistPending}
              data-testid="button-wishlist"
            >
              {isWishlistPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Heart 
                  className={`h-5 w-5 transition-colors ${
                    isInWishlist 
                      ? "fill-red-500 text-red-500" 
                      : ""
                  }`} 
                />
              )}
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="secondary">{product.condition}</Badge>
          {product.isBoosted && (
            <Badge className="bg-yellow-500">Featured</Badge>
          )}
          {isOnSale && (
            <Badge className="bg-red-500 text-white" data-testid="badge-sale">
              SALE
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-baseline gap-3">
          <p className={`text-4xl font-bold ${isOnSale ? "text-red-500 dark:text-red-400" : "text-primary"}`} data-testid="text-product-price">
            ₦{price.toLocaleString()}
          </p>
          {isOnSale && originalPrice && (
            <p className="text-xl text-muted-foreground line-through" data-testid="text-product-original-price">
              ₦{originalPrice.toLocaleString()}
            </p>
          )}
        </div>
        {isOnSale && discountPercent > 0 && (
          <p className="text-sm font-semibold text-green-600 dark:text-green-500" data-testid="text-discount-percent">
            You save {discountPercent}% off the original price
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 text-muted-foreground">
        {product.location && (
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            <span>{product.location}</span>
          </div>
        )}
        {distanceDisplay && (
          <Badge variant="secondary" className="text-sm py-0.5 px-2" data-testid="badge-seller-distance">
            <MapPin className="h-3 w-3 mr-1" />
            {distanceDisplay} away
          </Badge>
        )}
      </div>

      <div>
        <h2 className="font-semibold mb-2">Description</h2>
        <p className="text-muted-foreground whitespace-pre-wrap" data-testid="text-product-description">
          {product.description}
        </p>
      </div>
    </div>
  );
}
