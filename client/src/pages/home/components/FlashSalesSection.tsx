import { useState, useEffect, useMemo, useCallback } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Flame, Clock, Package, Zap, ArrowRight, ShoppingCart } from "lucide-react";

interface MockFlashSale {
  id: string;
  productId: string;
  salePrice: number;
  originalPrice: number;
  endTime: Date;
  quantity: number;
  sold: number;
  product: {
    id: string;
    title: string;
    images: string[];
  };
}

function generateMockFlashSales(): MockFlashSale[] {
  const now = new Date();
  
  return [
    {
      id: "flash-1",
      productId: "prod-1",
      salePrice: 15000,
      originalPrice: 25000,
      endTime: new Date(now.getTime() + 2 * 60 * 60 * 1000 + 30 * 60 * 1000),
      quantity: 50,
      sold: 42,
      product: {
        id: "prod-1",
        title: "Wireless Bluetooth Earbuds Pro",
        images: ["https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400"],
      },
    },
    {
      id: "flash-2",
      productId: "prod-2",
      salePrice: 8500,
      originalPrice: 15000,
      endTime: new Date(now.getTime() + 1 * 60 * 60 * 1000 + 15 * 60 * 1000),
      quantity: 30,
      sold: 27,
      product: {
        id: "prod-2",
        title: "Smart Watch Fitness Tracker",
        images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400"],
      },
    },
    {
      id: "flash-3",
      productId: "prod-3",
      salePrice: 3500,
      originalPrice: 7000,
      endTime: new Date(now.getTime() + 4 * 60 * 60 * 1000),
      quantity: 100,
      sold: 65,
      product: {
        id: "prod-3",
        title: "Portable Power Bank 20000mAh",
        images: ["https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400"],
      },
    },
    {
      id: "flash-4",
      productId: "prod-4",
      salePrice: 45000,
      originalPrice: 75000,
      endTime: new Date(now.getTime() + 3 * 60 * 60 * 1000 + 45 * 60 * 1000),
      quantity: 20,
      sold: 15,
      product: {
        id: "prod-4",
        title: "Gaming Mechanical Keyboard RGB",
        images: ["https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400"],
      },
    },
    {
      id: "flash-5",
      productId: "prod-5",
      salePrice: 12000,
      originalPrice: 22000,
      endTime: new Date(now.getTime() + 5 * 60 * 60 * 1000 + 20 * 60 * 1000),
      quantity: 40,
      sold: 18,
      product: {
        id: "prod-5",
        title: "Wireless Charging Pad Fast",
        images: ["https://images.unsplash.com/photo-1586816879360-004f5b0c51e5?w=400"],
      },
    },
    {
      id: "flash-6",
      productId: "prod-6",
      salePrice: 28000,
      originalPrice: 50000,
      endTime: new Date(now.getTime() + 0.5 * 60 * 60 * 1000),
      quantity: 15,
      sold: 13,
      product: {
        id: "prod-6",
        title: "Noise Cancelling Headphones",
        images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400"],
      },
    },
  ];
}

interface TimeRemaining {
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
  isExpired: boolean;
}

function calculateTimeRemaining(endTime: Date): TimeRemaining {
  const now = Date.now();
  const end = endTime.getTime();
  const total = Math.max(0, end - now);

  if (total <= 0) {
    return { hours: 0, minutes: 0, seconds: 0, total: 0, isExpired: true };
  }

  const hours = Math.floor(total / (1000 * 60 * 60));
  const minutes = Math.floor((total % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((total % (1000 * 60)) / 1000);

  return { hours, minutes, seconds, total, isExpired: false };
}

function CountdownTimer({ endTime }: { endTime: Date }) {
  const [timeLeft, setTimeLeft] = useState<TimeRemaining>(() => calculateTimeRemaining(endTime));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeRemaining(endTime));
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime]);

  const formatTime = (value: number) => value.toString().padStart(2, "0");

  const isUrgent = timeLeft.total < 1000 * 60 * 60;
  const isVeryUrgent = timeLeft.total < 1000 * 60 * 30;

  if (timeLeft.isExpired) {
    return (
      <div className="flex items-center gap-1 text-red-500 font-medium" data-testid="countdown-expired">
        <Clock className="h-3 w-3" />
        <span>Expired</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1" data-testid="countdown-timer">
      <Clock className={`h-3 w-3 ${isUrgent ? "text-red-500" : "text-muted-foreground"}`} />
      <div className="flex items-center gap-0.5">
        <TimeBox value={timeLeft.hours} isUrgent={isUrgent} isVeryUrgent={isVeryUrgent} />
        <span className={isUrgent ? "text-red-500 font-bold" : "text-muted-foreground"}>:</span>
        <TimeBox value={timeLeft.minutes} isUrgent={isUrgent} isVeryUrgent={isVeryUrgent} />
        <span className={isUrgent ? "text-red-500 font-bold" : "text-muted-foreground"}>:</span>
        <TimeBox value={timeLeft.seconds} isUrgent={isUrgent} isVeryUrgent={isVeryUrgent} animate />
      </div>
    </div>
  );
}

function TimeBox({ 
  value, 
  isUrgent, 
  isVeryUrgent, 
  animate 
}: { 
  value: number; 
  isUrgent: boolean; 
  isVeryUrgent: boolean; 
  animate?: boolean;
}) {
  const formatNumber = (num: number): string => num.toString().padStart(2, "0");
  
  const bgClass = isVeryUrgent
    ? "bg-red-500 text-white"
    : isUrgent
    ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
    : "bg-muted text-foreground";

  return (
    <span
      className={`min-w-[24px] px-1 py-0.5 text-xs ${bgClass} rounded font-mono font-bold text-center ${
        animate && isVeryUrgent ? "animate-pulse" : ""
      }`}
    >
      {formatNumber(value)}
    </span>
  );
}

function FlashSaleCard({ sale }: { sale: MockFlashSale }) {
  const remainingStock = sale.quantity - sale.sold;
  const isSoldOut = remainingStock <= 0;
  const isLowStock = remainingStock > 0 && remainingStock <= 5;
  const discountPercent = Math.round(
    ((sale.originalPrice - sale.salePrice) / sale.originalPrice) * 100
  );
  const soldPercentage = Math.round((sale.sold / sale.quantity) * 100);

  const timeLeft = calculateTimeRemaining(sale.endTime);
  const isEndingSoon = timeLeft.total < 1000 * 60 * 60;

  return (
    <Link href={`/products/${sale.productId}`}>
      <Card
        className={`min-w-[220px] max-w-[220px] hover-elevate cursor-pointer transition-all h-full ${
          isSoldOut ? "opacity-60" : ""
        } ${isEndingSoon && !isSoldOut ? "ring-2 ring-red-500/50" : ""}`}
        data-testid={`card-flash-sale-${sale.id}`}
      >
        <CardContent className="p-3">
          <div className="relative mb-2">
            <div className="aspect-square rounded-md overflow-hidden bg-muted">
              {sale.product.images && sale.product.images.length > 0 ? (
                <img
                  src={sale.product.images[0]}
                  alt={sale.product.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  data-testid={`img-flash-sale-${sale.id}`}
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
            </div>

            <div className="absolute top-2 left-2 flex flex-col gap-1">
              <Badge
                className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 gap-1"
                data-testid={`badge-discount-${sale.id}`}
              >
                <Zap className="h-3 w-3" />
                -{discountPercent}%
              </Badge>
              {isLowStock && !isSoldOut && (
                <Badge
                  className="bg-orange-500 text-white text-[10px] px-1.5 py-0.5 gap-1"
                  data-testid={`badge-low-stock-${sale.id}`}
                >
                  <Flame className="h-3 w-3" />
                  Only {remainingStock} left!
                </Badge>
              )}
            </div>

            {isEndingSoon && !isSoldOut && (
              <Badge
                className="absolute top-2 right-2 bg-red-600 text-white text-[10px] px-1.5 py-0.5 animate-pulse"
                data-testid={`badge-ending-soon-${sale.id}`}
              >
                Ending Soon!
              </Badge>
            )}

            {isSoldOut && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-md">
                <Badge
                  variant="destructive"
                  className="text-sm px-3 py-1 font-bold"
                  data-testid={`badge-sold-out-${sale.id}`}
                >
                  SOLD OUT
                </Badge>
              </div>
            )}
          </div>

          <h3
            className="text-sm font-medium line-clamp-2 mb-2 min-h-[2.5rem]"
            title={sale.product.title}
            data-testid={`text-title-${sale.id}`}
          >
            {sale.product.title}
          </h3>

          <div className="flex items-baseline gap-2 mb-2">
            <span
              className="text-lg font-bold text-red-500 dark:text-red-400"
              data-testid={`text-sale-price-${sale.id}`}
            >
              ₦{sale.salePrice.toLocaleString()}
            </span>
            <span
              className="text-xs text-muted-foreground line-through"
              data-testid={`text-original-price-${sale.id}`}
            >
              ₦{sale.originalPrice.toLocaleString()}
            </span>
          </div>

          <div className="space-y-2 mb-3">
            <Progress
              value={soldPercentage}
              className="h-2"
              data-testid={`progress-sold-${sale.id}`}
            />
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground" data-testid={`text-sold-count-${sale.id}`}>
                {sale.sold} sold
              </span>
              <span className={`font-medium ${isLowStock ? "text-orange-500" : "text-muted-foreground"}`} data-testid={`text-stock-${sale.id}`}>
                {remainingStock} left
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <CountdownTimer endTime={sale.endTime} />
          </div>

          {!isSoldOut && (
            <Button
              size="sm"
              className="w-full mt-3 gap-2 bg-red-500 hover:bg-red-600 text-white"
              data-testid={`button-buy-now-${sale.id}`}
            >
              <ShoppingCart className="h-4 w-4" />
              Buy Now
            </Button>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

function GlobalCountdown({ endTime }: { endTime: Date }) {
  const [timeLeft, setTimeLeft] = useState<TimeRemaining>(() => calculateTimeRemaining(endTime));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeRemaining(endTime));
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime]);

  const formatTime = (value: number) => value.toString().padStart(2, "0");

  if (timeLeft.isExpired) {
    return null;
  }

  const isUrgent = timeLeft.total < 1000 * 60 * 60;

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground hidden sm:inline">Ends in:</span>
      <div className="flex items-center gap-1">
        <div className={`flex flex-col items-center justify-center min-w-[36px] px-2 py-1 rounded ${isUrgent ? "bg-red-500 text-white" : "bg-muted"}`}>
          <span className="text-base font-bold font-mono">{formatTime(timeLeft.hours)}</span>
          <span className="text-[10px] uppercase">hrs</span>
        </div>
        <span className={`text-lg font-bold ${isUrgent ? "text-red-500" : "text-muted-foreground"}`}>:</span>
        <div className={`flex flex-col items-center justify-center min-w-[36px] px-2 py-1 rounded ${isUrgent ? "bg-red-500 text-white" : "bg-muted"}`}>
          <span className="text-base font-bold font-mono">{formatTime(timeLeft.minutes)}</span>
          <span className="text-[10px] uppercase">min</span>
        </div>
        <span className={`text-lg font-bold ${isUrgent ? "text-red-500" : "text-muted-foreground"}`}>:</span>
        <div className={`flex flex-col items-center justify-center min-w-[36px] px-2 py-1 rounded ${isUrgent ? "bg-red-500 text-white animate-pulse" : "bg-muted"}`}>
          <span className="text-base font-bold font-mono">{formatTime(timeLeft.seconds)}</span>
          <span className="text-[10px] uppercase">sec</span>
        </div>
      </div>
    </div>
  );
}

export function FlashSalesSection() {
  const flashSales = useMemo(() => generateMockFlashSales(), []);
  
  const sortedSales = useMemo(() => {
    return [...flashSales].sort((a, b) => a.endTime.getTime() - b.endTime.getTime());
  }, [flashSales]);

  const activeSales = sortedSales.filter(sale => {
    const timeLeft = calculateTimeRemaining(sale.endTime);
    return !timeLeft.isExpired;
  });

  const nearestEndTime = activeSales.length > 0 ? activeSales[0].endTime : null;

  if (activeSales.length === 0) {
    return null;
  }

  return (
    <section className="mb-8" data-testid="section-flash-sales">
      <div className="bg-gradient-to-r from-red-500 via-red-600 to-orange-500 rounded-t-lg p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-10 w-10 rounded-full bg-white/20 backdrop-blur">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white" data-testid="text-flash-sales-title">
                  Flash Sales
                </h2>
                <Badge className="bg-white/20 text-white border-0 text-xs animate-pulse">
                  <Flame className="h-3 w-3 mr-1" />
                  LIVE
                </Badge>
              </div>
              <p className="text-white/80 text-sm">Limited time deals - Don't miss out!</p>
            </div>
          </div>
          
          {nearestEndTime && (
            <div className="bg-white/10 backdrop-blur rounded-lg px-3 py-2">
              <GlobalCountdown endTime={nearestEndTime} />
            </div>
          )}
        </div>
      </div>

      <div className="bg-gradient-to-b from-red-50 to-background dark:from-red-950/20 dark:to-background rounded-b-lg p-4 border border-t-0 border-red-100 dark:border-red-900/30">
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
          {activeSales.map((sale) => (
            <FlashSaleCard key={sale.id} sale={sale} />
          ))}
        </div>

        <div className="flex justify-center mt-4">
          <Link href="/flash-sales">
            <Button variant="outline" className="gap-2 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400" data-testid="button-view-all-flash">
              View All Flash Sales
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
