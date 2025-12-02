import { useState, useCallback } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Zap, ArrowRight, Clock, Flame, RefreshCw } from "lucide-react";
import { useFlashSales, type FlashSaleWithProduct } from "./hooks/useFlashSales";
import { FlashSaleCard, FlashSaleCardSkeleton } from "./FlashSaleCard";
import { CountdownTimer } from "./CountdownTimer";

interface FlashSalesSectionProps {
  title?: string;
  limit?: number;
  showViewAll?: boolean;
  variant?: "carousel" | "grid" | "featured";
  className?: string;
}

export function FlashSalesSection({
  title = "Flash Sales",
  limit = 8,
  showViewAll = true,
  variant = "carousel",
  className = "",
}: FlashSalesSectionProps) {
  const { flashSales, isLoading, isError, refetch } = useFlashSales({
    activeOnly: true,
    limit,
    sortBy: "endingSoon",
  });

  const [expiredIds, setExpiredIds] = useState<Set<string>>(new Set());
  const [lastRefetchTime, setLastRefetchTime] = useState<number>(Date.now());

  const handleExpire = useCallback((saleId: string) => {
    const now = Date.now();
    const sale = flashSales.find(s => s.id === saleId);
    if (sale) {
      const endTime = new Date(sale.endTime).getTime();
      const bufferMs = 5000;
      if (now >= endTime - bufferMs) {
        setExpiredIds((prev) => new Set(prev).add(saleId));
      }
    }
  }, [flashSales]);

  const handleRefresh = useCallback(() => {
    setExpiredIds(new Set());
    setLastRefetchTime(Date.now());
    refetch();
  }, [refetch]);

  const activeSales = flashSales.filter((sale) => {
    if (expiredIds.has(sale.id)) return false;
    const now = Date.now();
    const endTime = new Date(sale.endTime).getTime();
    const startTime = new Date(sale.startTime).getTime();
    return endTime > now && startTime <= now;
  });
  const nearestEndTime = activeSales.length > 0 ? activeSales[0].endTime : null;

  if (isLoading) {
    return (
      <section className={`py-6 ${className}`} data-testid="flash-sales-loading">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-6" />
            <Skeleton className="h-7 w-32" />
          </div>
          <Skeleton className="h-9 w-24" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: limit > 5 ? 5 : limit }).map((_, i) => (
            <FlashSaleCardSkeleton key={i} variant={variant === "featured" ? "featured" : "default"} />
          ))}
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className={`py-6 ${className}`} data-testid="flash-sales-error">
        <Card className="border-destructive/50">
          <CardContent className="flex flex-col items-center justify-center py-8 gap-4">
            <p className="text-muted-foreground">Failed to load flash sales</p>
            <Button variant="outline" onClick={() => refetch()} className="gap-2" data-testid="button-retry-flash">
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      </section>
    );
  }

  if (activeSales.length === 0) {
    return (
      <section className={`py-6 ${className}`} data-testid="flash-sales-empty">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center h-8 w-8 rounded-md bg-red-500/10">
              <Zap className="h-5 w-5 text-red-500" />
            </div>
            <h2 className="text-xl font-bold" data-testid="text-flash-sales-title">{title}</h2>
          </div>
          <Button variant="ghost" size="sm" className="gap-1" onClick={handleRefresh} data-testid="button-refresh-flash">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
            <div className="flex items-center justify-center h-16 w-16 rounded-full bg-muted">
              <Clock className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="text-center">
              <h3 className="font-semibold text-lg mb-1" data-testid="text-no-flash-title">No Active Flash Sales</h3>
              <p className="text-muted-foreground text-sm max-w-md">
                Flash sales are time-limited deals. Check back soon for amazing discounts on popular items!
              </p>
            </div>
            {showViewAll && (
              <Link href="/flash-sales">
                <Button variant="outline" size="sm" className="gap-1" data-testid="button-view-upcoming">
                  View Upcoming Sales
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className={`py-6 ${className}`} data-testid="flash-sales-section">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center h-8 w-8 rounded-md bg-red-500/10">
            <Zap className="h-5 w-5 text-red-500" />
          </div>
          <h2 className="text-xl font-bold" data-testid="text-flash-sales-title">{title}</h2>
          {nearestEndTime && (
            <div className="hidden sm:flex items-center gap-2 ml-2">
              <Badge variant="outline" className="gap-1 text-muted-foreground">
                <Clock className="h-3 w-3" />
                Ends soon
              </Badge>
              <CountdownTimer endTime={nearestEndTime} size="sm" showDays={false} />
            </div>
          )}
        </div>
        {showViewAll && (
          <Link href="/flash-sales">
            <Button variant="ghost" size="sm" className="gap-1" data-testid="button-view-all-flash">
              View All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        )}
      </div>

      {variant === "carousel" ? (
        <Carousel
          opts={{
            align: "start",
            loop: activeSales.length > 4,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-2 md:-ml-4">
            {activeSales.map((sale) => (
              <CarouselItem
                key={sale.id}
                className="pl-2 md:pl-4 basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5"
              >
                <FlashSaleCard
                  flashSale={sale}
                  variant="default"
                  onExpire={() => handleExpire(sale.id)}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          {activeSales.length > 4 && (
            <>
              <CarouselPrevious className="hidden sm:flex -left-4" data-testid="button-carousel-prev" />
              <CarouselNext className="hidden sm:flex -right-4" data-testid="button-carousel-next" />
            </>
          )}
        </Carousel>
      ) : variant === "featured" ? (
        <Carousel
          opts={{
            align: "start",
            loop: activeSales.length > 3,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-2 md:-ml-4">
            {activeSales.map((sale) => (
              <CarouselItem
                key={sale.id}
                className="pl-2 md:pl-4 basis-2/3 sm:basis-1/2 md:basis-1/3 lg:basis-1/4"
              >
                <FlashSaleCard
                  flashSale={sale}
                  variant="featured"
                  onExpire={() => handleExpire(sale.id)}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          {activeSales.length > 3 && (
            <>
              <CarouselPrevious className="hidden sm:flex -left-4" />
              <CarouselNext className="hidden sm:flex -right-4" />
            </>
          )}
        </Carousel>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {activeSales.map((sale) => (
            <FlashSaleCard
              key={sale.id}
              flashSale={sale}
              variant="default"
              onExpire={() => handleExpire(sale.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

interface FeaturedFlashSalesProps {
  className?: string;
}

export function FeaturedFlashSales({ className = "" }: FeaturedFlashSalesProps) {
  const { flashSales, isLoading, isError, refetch } = useFlashSales({
    activeOnly: true,
    limit: 6,
    sortBy: "endingSoon",
  });

  const [expiredIds, setExpiredIds] = useState<Set<string>>(new Set());

  const handleExpire = useCallback((saleId: string) => {
    const now = Date.now();
    const sale = flashSales.find(s => s.id === saleId);
    if (sale) {
      const endTime = new Date(sale.endTime).getTime();
      const bufferMs = 5000;
      if (now >= endTime - bufferMs) {
        setExpiredIds((prev) => new Set(prev).add(saleId));
      }
    }
  }, [flashSales]);

  const handleRefresh = useCallback(() => {
    setExpiredIds(new Set());
    refetch();
  }, [refetch]);

  const activeSales = flashSales.filter((sale) => {
    if (expiredIds.has(sale.id)) return false;
    const now = Date.now();
    const endTime = new Date(sale.endTime).getTime();
    const startTime = new Date(sale.startTime).getTime();
    return endTime > now && startTime <= now;
  });

  if (isLoading) {
    return (
      <Card className={`overflow-hidden ${className}`} data-testid="featured-flash-loading">
        <CardHeader className="bg-gradient-to-r from-red-500 to-orange-500 text-white">
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-6 bg-white/20" />
            <Skeleton className="h-6 w-32 bg-white/20" />
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <FlashSaleCardSkeleton key={i} variant="compact" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className={`overflow-hidden ${className}`} data-testid="featured-flash-error">
        <CardHeader className="bg-gradient-to-r from-red-500 to-orange-500 text-white py-3 px-4">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            <CardTitle className="text-lg">Flash Sales</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground mb-4">Unable to load flash sales</p>
          <Button variant="outline" size="sm" onClick={handleRefresh} className="gap-1">
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (activeSales.length === 0) {
    return (
      <Card className={`overflow-hidden ${className}`} data-testid="featured-flash-empty">
        <CardHeader className="bg-gradient-to-r from-red-500 to-orange-500 text-white py-3 px-4">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            <CardTitle className="text-lg">Flash Sales</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="py-8 text-center">
          <Clock className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
          <p className="font-medium mb-1">No Active Flash Sales</p>
          <p className="text-sm text-muted-foreground mb-4">Check back soon for amazing deals!</p>
          <Link href="/flash-sales">
            <Button variant="outline" size="sm" className="gap-1">
              View Upcoming Sales
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`overflow-hidden ${className}`} data-testid="featured-flash-sales">
      <CardHeader className="bg-gradient-to-r from-red-500 to-orange-500 text-white py-3 px-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            <CardTitle className="text-lg">Flash Sales</CardTitle>
            <Badge className="bg-white/20 text-white border-0 gap-1">
              <Flame className="h-3 w-3" />
              {activeSales.length} Active
            </Badge>
          </div>
          {activeSales.length > 0 && (
            <CountdownTimer
              endTime={activeSales[0].endTime}
              size="sm"
              showDays={false}
            />
          )}
        </div>
      </CardHeader>
      <CardContent className="p-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {activeSales.slice(0, 4).map((sale) => (
            <FlashSaleCard
              key={sale.id}
              flashSale={sale}
              variant="compact"
              onExpire={() => handleExpire(sale.id)}
            />
          ))}
        </div>
        {activeSales.length > 4 && (
          <Link href="/flash-sales">
            <Button variant="ghost" className="w-full mt-3 gap-1" data-testid="button-see-all-flash">
              See All {activeSales.length} Flash Sales
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
}

interface FlashSaleBannerProps {
  flashSale: FlashSaleWithProduct;
  className?: string;
}

export function FlashSaleBanner({ flashSale, className = "" }: FlashSaleBannerProps) {
  const { product } = flashSale;
  if (!product) return null;

  const salePrice = parseFloat(String(flashSale.salePrice));
  const originalPrice = parseFloat(String(flashSale.originalPrice));
  const discount = Math.round(((originalPrice - salePrice) / originalPrice) * 100);
  const images = product.images || [];
  const imageUrl = images[0] || "/placeholder-product.png";

  return (
    <Link href={`/products/${product.id}`}>
      <Card className={`overflow-hidden hover-elevate active-elevate-2 cursor-pointer ${className}`} data-testid={`flash-banner-${flashSale.id}`}>
        <div className="relative bg-gradient-to-r from-red-500 to-orange-500">
          <div className="flex items-center gap-4 p-4">
            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-white/10">
              <img
                src={imageUrl}
                alt={product.title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="flex-1 text-white">
              <div className="flex items-center gap-2 mb-1">
                <Zap className="h-4 w-4" />
                <span className="text-sm font-medium">Flash Sale</span>
                <Badge className="bg-white/20 text-white border-0">
                  -{discount}% OFF
                </Badge>
              </div>
              <h3 className="font-bold line-clamp-1 mb-1">{product.title}</h3>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold">₦{salePrice.toLocaleString()}</span>
                <span className="text-sm text-white/70 line-through">₦{originalPrice.toLocaleString()}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <CountdownTimer endTime={flashSale.endTime} size="sm" showDays={false} />
              <Button size="sm" variant="secondary" className="gap-1 bg-white text-red-500">
                Buy Now
                <ArrowRight className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}

export { FlashSaleCard, FlashSaleCardSkeleton } from "./FlashSaleCard";
export { CountdownTimer, CompactCountdown } from "./CountdownTimer";
export { useFlashSales, useFlashSale, usePurchaseFlashSale } from "./hooks/useFlashSales";
export type { FlashSaleWithProduct } from "./hooks/useFlashSales";
