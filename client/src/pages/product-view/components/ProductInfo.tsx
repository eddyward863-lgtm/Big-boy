import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MapPin, Heart, Share2, Check, Loader2, Flame, Zap, ShieldCheck, AlertCircle, Package, Ruler, Palette, Link2, Send } from "lucide-react";
import type { ProductInfoProps } from "../types";

interface ProductVariants {
  size?: string[];
  color?: string[];
  [key: string]: string[] | undefined;
}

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
  onShareToPlug,
  onWishlistToggle,
  isWishlistPending,
}: ProductInfoProps) {
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  
  const isHotDeal = isOnSale && discountPercent > 20;
  const stockQuantity = (product as any).stockQuantity ?? 0;
  const isLowStock = stockQuantity > 0 && stockQuantity < 5;
  const isOutOfStock = stockQuantity === 0 && (product as any).stockQuantity !== undefined && (product as any).stockQuantity !== null;
  const sellerKycVerified = product.seller?.ninVerified || product.seller?.isVerified;
  
  const variants: ProductVariants | null = (product as any).productVariants || (product as any).variants || null;
  const hasVariants = variants && Object.keys(variants).some(key => {
    const arr = variants[key];
    return Array.isArray(arr) && arr.length > 0;
  });

  const handleVariantSelect = (variantType: string, value: string) => {
    setSelectedVariants(prev => ({
      ...prev,
      [variantType]: prev[variantType] === value ? '' : value
    }));
  };

  const getVariantIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'size':
        return Ruler;
      case 'color':
        return Palette;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-start justify-between mb-2 gap-2">
          <h1 className="text-3xl font-bold" data-testid="text-product-title">
            {product.title}
          </h1>
          <div className="flex gap-1 flex-shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  data-testid="button-share"
                >
                  {showCopied ? (
                    <Check className="h-5 w-5 text-green-500" />
                  ) : (
                    <Share2 className="h-5 w-5" />
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem 
                  onClick={onShare}
                  className="gap-2 cursor-pointer"
                  data-testid="menu-item-copy-link"
                >
                  <Link2 className="h-4 w-4" />
                  Copy Link
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={onShareToPlug}
                  className="gap-2 cursor-pointer"
                  data-testid="menu-item-share-to-plug"
                >
                  <Send className="h-4 w-4" />
                  Share to The Plug
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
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
          
          {product.isSold && (
            <Badge className="bg-gray-500 text-white" data-testid="badge-sold">
              <Package className="h-3 w-3 mr-1" />
              Sold
            </Badge>
          )}
          
          {product.isFeatured && !product.isSold && (
            <Badge className="bg-purple-500 text-white" data-testid="badge-flash-sale">
              <Zap className="h-3 w-3 mr-1" />
              Flash Sale
            </Badge>
          )}
          
          {isHotDeal && !product.isSold && (
            <Badge className="bg-orange-500 text-white" data-testid="badge-hot-deal">
              <Flame className="h-3 w-3 mr-1" />
              Hot Deal
            </Badge>
          )}
          
          {product.isBoosted && (
            <Badge className="bg-yellow-500">Featured</Badge>
          )}
          
          {isOnSale && !product.isSold && (
            <Badge className="bg-red-500 text-white" data-testid="badge-sale">
              SALE
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-baseline gap-3">
          <p className={`text-4xl font-bold ${isOnSale && !product.isSold ? "text-red-500 dark:text-red-400" : "text-primary"}`} data-testid="text-product-price">
            ₦{price.toLocaleString()}
          </p>
          {isOnSale && originalPrice && (
            <p className="text-xl text-muted-foreground line-through" data-testid="text-product-original-price">
              ₦{originalPrice.toLocaleString()}
            </p>
          )}
        </div>
        {isOnSale && discountPercent > 0 && !product.isSold && (
          <p className="text-sm font-semibold text-green-600 dark:text-green-500" data-testid="text-discount-percent">
            You save {discountPercent}% off the original price
          </p>
        )}
      </div>

      {isLowStock && !product.isSold && (
        <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400" data-testid="text-low-stock">
          <AlertCircle className="h-4 w-4" />
          <span className="text-sm font-semibold">Only {stockQuantity} left!</span>
        </div>
      )}

      {isOutOfStock && !product.isSold && (
        <div className="flex items-center gap-2 text-red-600 dark:text-red-400" data-testid="text-out-of-stock">
          <AlertCircle className="h-4 w-4" />
          <span className="text-sm font-semibold">Out of stock</span>
        </div>
      )}

      {sellerKycVerified && (
        <div className="flex items-center gap-2" data-testid="seller-verification-badge">
          <Badge variant="outline" className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300">
            <ShieldCheck className="h-3 w-3 mr-1" />
            Verified Seller
          </Badge>
        </div>
      )}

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

      {hasVariants && variants && (
        <div className="space-y-4" data-testid="section-product-variants">
          <h2 className="font-semibold">Product Options</h2>
          {Object.entries(variants).map(([variantType, options]) => {
            if (!Array.isArray(options) || options.length === 0) return null;
            const Icon = getVariantIcon(variantType);
            return (
              <div key={variantType} className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium capitalize">
                  {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
                  {variantType}
                </div>
                <div className="flex flex-wrap gap-2">
                  {options.map((option) => {
                    const isSelected = selectedVariants[variantType] === option;
                    return (
                      <Button
                        key={option}
                        variant={isSelected ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleVariantSelect(variantType, option)}
                        className={`min-w-[60px] ${isSelected ? "" : ""}`}
                        data-testid={`button-variant-${variantType}-${option}`}
                      >
                        {option}
                      </Button>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {Object.values(selectedVariants).some(Boolean) && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground" data-testid="text-selected-variants">
              <span>Selected:</span>
              {Object.entries(selectedVariants)
                .filter(([, value]) => value)
                .map(([type, value]) => (
                  <Badge key={type} variant="secondary" className="capitalize">
                    {type}: {value}
                  </Badge>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
