import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingCart, Zap, Flame, ImageOff, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { CountdownTimer, CompactCountdown } from "./CountdownTimer";
import {
  calculateDiscountPercentage,
  getStockStatus,
  type FlashSaleWithProduct,
} from "./hooks/useFlashSales";

interface FlashSaleCardProps {
  flashSale: FlashSaleWithProduct;
  variant?: "default" | "compact" | "featured";
  onExpire?: () => void;
}

export function FlashSaleCard({ flashSale, variant = "default", onExpire }: FlashSaleCardProps) {
  const { isAuthenticated } = useAuth();
  const { addToCart, isAddingToCart } = useCart();
  const { toast } = useToast();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const { product } = flashSale;
  if (!product) return null;

  const salePrice = parseFloat(String(flashSale.salePrice));
  const originalPrice = parseFloat(String(flashSale.originalPrice));
  const discount = calculateDiscountPercentage(originalPrice, salePrice);
  const stockStatus = getStockStatus(flashSale.sold || 0, flashSale.quantity || 0);
  const images = product.images || [];
  const imageUrl = images[0] || "/placeholder-product.png";

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast({
        variant: "destructive",
        title: "Login Required",
        description: "Please log in to add items to your cart",
      });
      return;
    }

    if (stockStatus.isSoldOut) {
      toast({
        variant: "destructive",
        title: "Out of Stock",
        description: "This flash sale item is sold out",
      });
      return;
    }

    try {
      await addToCart({ productId: product.id, quantity: 1 });
      toast({
        title: "Added to Cart",
        description: `${product.title} added at flash sale price`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to add to cart",
      });
    }
  };

  if (variant === "compact") {
    return (
      <Link href={`/products/${product.id}`}>
        <Card className="group overflow-hidden hover-elevate active-elevate-2 cursor-pointer" data-testid={`flash-sale-card-compact-${flashSale.id}`}>
          <div className="flex gap-3 p-3">
            <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-md bg-muted">
              {!imageLoaded && !imageError && <Skeleton className="absolute inset-0" />}
              {imageError ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <ImageOff className="h-4 w-4 text-muted-foreground" />
                </div>
              ) : (
                <img
                  src={imageUrl}
                  alt={product.title}
                  className={`h-full w-full object-cover ${imageLoaded ? "opacity-100" : "opacity-0"}`}
                  loading="lazy"
                  onLoad={() => setImageLoaded(true)}
                  onError={() => setImageError(true)}
                />
              )}
              <Badge className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] px-1.5 py-0">
                -{discount}%
              </Badge>
            </div>
            <div className="flex flex-1 flex-col justify-between">
              <h4 className="text-sm font-medium line-clamp-1">{product.title}</h4>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-red-500">₦{salePrice.toLocaleString()}</span>
                <span className="text-xs text-muted-foreground line-through">₦{originalPrice.toLocaleString()}</span>
              </div>
              <CompactCountdown endTime={flashSale.endTime} onExpire={onExpire} className="text-xs" />
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  if (variant === "featured") {
    return (
      <Link href={`/products/${product.id}`}>
        <Card className="group relative overflow-hidden hover-elevate active-elevate-2 cursor-pointer h-full" data-testid={`flash-sale-card-featured-${flashSale.id}`}>
          <div className="aspect-[4/5] relative overflow-hidden bg-muted">
            {!imageLoaded && !imageError && <Skeleton className="absolute inset-0" />}
            {imageError ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <ImageOff className="h-8 w-8 text-muted-foreground" />
              </div>
            ) : (
              <img
                src={imageUrl}
                alt={product.title}
                className={`h-full w-full object-cover transition-all duration-300 group-hover:scale-105 ${imageLoaded ? "opacity-100" : "opacity-0"}`}
                loading="lazy"
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageError(true)}
              />
            )}
            <div className="absolute top-2 left-2 flex flex-col gap-1">
              <Badge className="bg-red-500 text-white gap-1" data-testid={`badge-flash-discount-${flashSale.id}`}>
                <Zap className="h-3 w-3" />
                -{discount}% OFF
              </Badge>
              {stockStatus.isLowStock && !stockStatus.isSoldOut && (
                <Badge className="bg-orange-500 text-white gap-1" data-testid={`badge-low-stock-${flashSale.id}`}>
                  <Flame className="h-3 w-3" />
                  Only {stockStatus.remaining} left
                </Badge>
              )}
            </div>
            <div className="absolute bottom-2 left-2 right-2">
              <CountdownTimer endTime={flashSale.endTime} onExpire={onExpire} size="sm" />
            </div>
          </div>
          <CardContent className="p-4">
            <h3 className="font-semibold line-clamp-2 text-sm mb-2" data-testid={`text-flash-title-${flashSale.id}`}>
              {product.title}
            </h3>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl font-bold text-red-500 dark:text-red-400" data-testid={`text-flash-price-${flashSale.id}`}>
                ₦{salePrice.toLocaleString()}
              </span>
              <span className="text-sm text-muted-foreground line-through" data-testid={`text-flash-original-${flashSale.id}`}>
                ₦{originalPrice.toLocaleString()}
              </span>
            </div>
            <div className="space-y-2 mb-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{flashSale.sold || 0} sold</span>
                <span className={`font-medium ${stockStatus.isLowStock ? "text-orange-500" : "text-muted-foreground"}`}>
                  {stockStatus.remaining} left
                </span>
              </div>
              <Progress
                value={stockStatus.percentage}
                className="h-2"
                data-testid={`progress-stock-${flashSale.id}`}
              />
            </div>
            <Button
              className="w-full gap-2"
              size="sm"
              disabled={stockStatus.isSoldOut || isAddingToCart}
              onClick={handleAddToCart}
              data-testid={`button-add-flash-${flashSale.id}`}
            >
              {isAddingToCart ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShoppingCart className="h-4 w-4" />
              )}
              {stockStatus.isSoldOut ? "Sold Out" : "Buy Now"}
            </Button>
          </CardContent>
        </Card>
      </Link>
    );
  }

  return (
    <Link href={`/products/${product.id}`}>
      <Card className="group overflow-hidden hover-elevate active-elevate-2 cursor-pointer h-full" data-testid={`flash-sale-card-${flashSale.id}`}>
        <div className="aspect-square relative overflow-hidden bg-muted">
          {!imageLoaded && !imageError && <Skeleton className="absolute inset-0" />}
          {imageError ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <ImageOff className="h-8 w-8 text-muted-foreground" />
            </div>
          ) : (
            <img
              src={imageUrl}
              alt={product.title}
              className={`h-full w-full object-cover transition-all duration-300 group-hover:scale-105 ${imageLoaded ? "opacity-100" : "opacity-0"}`}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
            />
          )}
          <Badge className="absolute top-2 left-2 bg-red-500 text-white gap-1 z-10" data-testid={`badge-discount-${flashSale.id}`}>
            <Zap className="h-3 w-3" />
            -{discount}%
          </Badge>
          {stockStatus.isLowStock && !stockStatus.isSoldOut && (
            <Badge className="absolute top-2 right-2 bg-orange-500 text-white gap-1 z-10" data-testid={`badge-hurry-${flashSale.id}`}>
              <Flame className="h-3 w-3" />
              Hurry! {stockStatus.remaining} left
            </Badge>
          )}
          {stockStatus.isSoldOut && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
              <Badge variant="destructive" className="text-base px-4 py-2">Sold Out</Badge>
            </div>
          )}
        </div>
        <CardContent className="p-3">
          <h3 className="font-semibold line-clamp-2 text-sm mb-2" data-testid={`text-product-title-${flashSale.id}`}>
            {product.title}
          </h3>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg font-bold text-red-500 dark:text-red-400" data-testid={`text-sale-price-${flashSale.id}`}>
              ₦{salePrice.toLocaleString()}
            </span>
            <span className="text-xs text-muted-foreground line-through" data-testid={`text-original-price-${flashSale.id}`}>
              ₦{originalPrice.toLocaleString()}
            </span>
          </div>
          <div className="space-y-1.5 mb-3">
            <Progress
              value={stockStatus.percentage}
              className="h-1.5"
              data-testid={`progress-sold-${flashSale.id}`}
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{flashSale.sold || 0} sold</span>
              <CountdownTimer endTime={flashSale.endTime} onExpire={onExpire} size="sm" showDays={false} />
            </div>
          </div>
          <Button
            className="w-full gap-2"
            size="sm"
            disabled={stockStatus.isSoldOut || isAddingToCart}
            onClick={handleAddToCart}
            data-testid={`button-buy-now-${flashSale.id}`}
          >
            {isAddingToCart ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShoppingCart className="h-4 w-4" />
            )}
            {stockStatus.isSoldOut ? "Sold Out" : "Buy Now"}
          </Button>
        </CardContent>
      </Card>
    </Link>
  );
}

export function FlashSaleCardSkeleton({ variant = "default" }: { variant?: "default" | "compact" | "featured" }) {
  if (variant === "compact") {
    return (
      <Card className="overflow-hidden">
        <div className="flex gap-3 p-3">
          <Skeleton className="h-16 w-16 rounded-md" />
          <div className="flex flex-1 flex-col justify-between">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <Skeleton className={variant === "featured" ? "aspect-[4/5]" : "aspect-square"} />
      <CardContent className="p-3">
        <Skeleton className="h-4 w-3/4 mb-2" />
        <Skeleton className="h-5 w-1/2 mb-2" />
        <Skeleton className="h-1.5 w-full mb-2" />
        <Skeleton className="h-8 w-full" />
      </CardContent>
    </Card>
  );
}
