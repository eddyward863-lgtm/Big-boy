import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Flame, Clock, Package } from "lucide-react";

interface FlashSale {
  id: string;
  productId: string;
  salePrice: string;
  originalPrice: string;
  startTime: string;
  endTime: string;
  quantity: number;
  sold: number;
  isActive: boolean;
  product: {
    id: string;
    title: string;
    images: string[];
    price: string;
    seller: {
      firstName: string | null;
      lastName: string | null;
    };
  };
}

function CountdownTimer({ endTime }: { endTime: string }) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const end = new Date(endTime).getTime();
      const now = Date.now();
      const diff = end - now;

      if (diff <= 0) {
        return { hours: 0, minutes: 0, seconds: 0 };
      }

      return {
        hours: Math.floor(diff / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      };
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime]);

  const formatTime = (value: number) => value.toString().padStart(2, "0");

  return (
    <div className="flex items-center gap-1 text-sm font-mono" data-testid="countdown-timer">
      <Clock className="h-3 w-3" />
      <span>
        {formatTime(timeLeft.hours)}:{formatTime(timeLeft.minutes)}:{formatTime(timeLeft.seconds)}
      </span>
    </div>
  );
}

function FlashSaleCard({ sale }: { sale: FlashSale }) {
  const remainingStock = sale.quantity - sale.sold;
  const isSoldOut = remainingStock <= 0;
  const discountPercent = Math.round(
    ((parseFloat(sale.originalPrice) - parseFloat(sale.salePrice)) / parseFloat(sale.originalPrice)) * 100
  );

  return (
    <Link href={`/product/${sale.productId}`}>
      <Card
        className={`min-w-[200px] max-w-[200px] hover-elevate cursor-pointer transition-all ${
          isSoldOut ? "opacity-60 grayscale" : ""
        }`}
        data-testid={`card-flash-sale-${sale.id}`}
      >
        <CardContent className="p-3">
          <div className="relative mb-2">
            <div className="aspect-square rounded-md overflow-hidden bg-muted">
              {sale.product.images && sale.product.images.length > 0 ? (
                <img
                  src={sale.product.images[0]}
                  alt={sale.product.title}
                  className="w-full h-full object-cover"
                  data-testid={`img-flash-sale-${sale.id}`}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
            </div>

            <div className="absolute top-2 left-2 flex flex-col gap-1">
              <Badge
                variant="destructive"
                className="text-[10px] px-1.5 py-0.5"
                data-testid={`badge-hot-deal-${sale.id}`}
              >
                <Flame className="h-3 w-3 mr-1" />
                HOT DEAL
              </Badge>
              {discountPercent > 0 && (
                <Badge
                  variant="secondary"
                  className="text-[10px] px-1.5 py-0.5"
                  data-testid={`badge-discount-${sale.id}`}
                >
                  -{discountPercent}%
                </Badge>
              )}
            </div>

            {isSoldOut && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-md">
                <Badge
                  variant="outline"
                  className="bg-background text-foreground font-bold"
                  data-testid={`badge-sold-out-${sale.id}`}
                >
                  SOLD OUT
                </Badge>
              </div>
            )}
          </div>

          <h3
            className="text-sm font-medium truncate mb-1"
            title={sale.product.title}
            data-testid={`text-title-${sale.id}`}
          >
            {sale.product.title}
          </h3>

          <div className="flex items-baseline gap-2 mb-2">
            <span
              className="text-base font-bold text-destructive"
              data-testid={`text-sale-price-${sale.id}`}
            >
              NGN{parseFloat(sale.salePrice).toLocaleString()}
            </span>
            <span
              className="text-xs text-muted-foreground line-through"
              data-testid={`text-original-price-${sale.id}`}
            >
              NGN{parseFloat(sale.originalPrice).toLocaleString()}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <CountdownTimer endTime={sale.endTime} />
            <span data-testid={`text-stock-${sale.id}`}>
              {isSoldOut ? "0 left" : `${remainingStock} left`}
            </span>
          </div>

          {!isSoldOut && (
            <div className="mt-2">
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-destructive transition-all"
                  style={{ width: `${(sale.sold / sale.quantity) * 100}%` }}
                  data-testid={`progress-sold-${sale.id}`}
                />
              </div>
              <p
                className="text-[10px] text-muted-foreground mt-1"
                data-testid={`text-sold-count-${sale.id}`}
              >
                {sale.sold} sold
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

function FlashSaleSkeleton() {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="min-w-[200px] max-w-[200px]">
          <CardContent className="p-3">
            <Skeleton className="aspect-square rounded-md mb-2" />
            <Skeleton className="h-4 w-3/4 mb-2" />
            <Skeleton className="h-5 w-1/2 mb-2" />
            <Skeleton className="h-3 w-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function FlashSalesSection() {
  const { data: flashSales, isLoading } = useQuery<FlashSale[]>({
    queryKey: ["/api/flash-sales"],
  });

  if (isLoading) {
    return (
      <div className="mb-8" data-testid="section-flash-sales-loading">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="h-5 w-5 text-destructive" />
          <h2 className="text-lg font-semibold">Flash Sales</h2>
        </div>
        <FlashSaleSkeleton />
      </div>
    );
  }

  if (!flashSales || flashSales.length === 0) {
    return (
      <div className="mb-8" data-testid="section-flash-sales-empty">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold">Flash Sales</h2>
        </div>
        <div className="flex flex-col items-center justify-center py-8 px-4 rounded-lg bg-muted/30 border border-dashed">
          <Flame className="h-10 w-10 text-muted-foreground mb-3" />
          <p className="text-muted-foreground text-center">No flash sales right now</p>
          <p className="text-sm text-muted-foreground text-center mt-1">Check back later for hot deals!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-8" data-testid="section-flash-sales">
      <div className="flex items-center gap-2 mb-4">
        <Flame className="h-5 w-5 text-destructive" />
        <h2 className="text-lg font-semibold">Flash Sales</h2>
        <Badge variant="destructive" className="text-[10px] animate-pulse">
          LIVE
        </Badge>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
        {flashSales.map((sale) => (
          <FlashSaleCard key={sale.id} sale={sale} />
        ))}
      </div>
    </div>
  );
}
