import { useState, useEffect, useMemo } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Flame,
  Clock,
  Package,
  Zap,
  ShoppingCart,
  Filter,
  TrendingUp,
  Timer,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FlashSale {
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
    category?: string;
  };
}

function generateMockFlashSales(): FlashSale[] {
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
        category: "Electronics",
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
        category: "Electronics",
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
        category: "Electronics",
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
        category: "Gaming",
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
        category: "Electronics",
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
        category: "Audio",
      },
    },
    {
      id: "flash-7",
      productId: "prod-7",
      salePrice: 5500,
      originalPrice: 12000,
      endTime: new Date(now.getTime() + 6 * 60 * 60 * 1000),
      quantity: 80,
      sold: 35,
      product: {
        id: "prod-7",
        title: "USB-C Hub 7-in-1 Adapter",
        images: ["https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=400"],
        category: "Electronics",
      },
    },
    {
      id: "flash-8",
      productId: "prod-8",
      salePrice: 18000,
      originalPrice: 35000,
      endTime: new Date(now.getTime() + 2 * 60 * 60 * 1000),
      quantity: 25,
      sold: 20,
      product: {
        id: "prod-8",
        title: "Laptop Stand Adjustable",
        images: ["https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400"],
        category: "Accessories",
      },
    },
    {
      id: "flash-9",
      productId: "prod-9",
      salePrice: 2500,
      originalPrice: 5000,
      endTime: new Date(now.getTime() + 8 * 60 * 60 * 1000),
      quantity: 200,
      sold: 156,
      product: {
        id: "prod-9",
        title: "LED Desk Lamp Touch Control",
        images: ["https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400"],
        category: "Home",
      },
    },
    {
      id: "flash-10",
      productId: "prod-10",
      salePrice: 35000,
      originalPrice: 60000,
      endTime: new Date(now.getTime() + 1.5 * 60 * 60 * 1000),
      quantity: 10,
      sold: 8,
      product: {
        id: "prod-10",
        title: "Webcam 4K Ultra HD",
        images: ["https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=400"],
        category: "Electronics",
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
        <span className={`min-w-[24px] px-1 py-0.5 text-xs rounded font-mono font-bold text-center ${
          isVeryUrgent ? "bg-red-500 text-white animate-pulse" : isUrgent ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300" : "bg-muted text-foreground"
        }`}>
          {formatTime(timeLeft.hours)}
        </span>
        <span className={isUrgent ? "text-red-500 font-bold" : "text-muted-foreground"}>:</span>
        <span className={`min-w-[24px] px-1 py-0.5 text-xs rounded font-mono font-bold text-center ${
          isVeryUrgent ? "bg-red-500 text-white" : isUrgent ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300" : "bg-muted text-foreground"
        }`}>
          {formatTime(timeLeft.minutes)}
        </span>
        <span className={isUrgent ? "text-red-500 font-bold" : "text-muted-foreground"}>:</span>
        <span className={`min-w-[24px] px-1 py-0.5 text-xs rounded font-mono font-bold text-center ${
          isVeryUrgent ? "bg-red-500 text-white animate-pulse" : isUrgent ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300" : "bg-muted text-foreground"
        }`}>
          {formatTime(timeLeft.seconds)}
        </span>
      </div>
    </div>
  );
}

function FlashSaleCard({ sale }: { sale: FlashSale }) {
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
        className={`hover-elevate cursor-pointer transition-all h-full ${
          isSoldOut ? "opacity-60" : ""
        } ${isEndingSoon && !isSoldOut ? "ring-2 ring-red-500/50" : ""}`}
        data-testid={`card-flash-sale-${sale.id}`}
      >
        <CardContent className="p-4">
          <div className="relative mb-3">
            <div className="aspect-square rounded-lg overflow-hidden bg-muted">
              {sale.product.images && sale.product.images.length > 0 ? (
                <img
                  src={sale.product.images[0]}
                  alt={sale.product.title}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  data-testid={`img-flash-sale-${sale.id}`}
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="h-12 w-12 text-muted-foreground" />
                </div>
              )}
            </div>

            <div className="absolute top-2 left-2 flex flex-col gap-1">
              <Badge
                className="bg-red-500 text-white text-xs px-2 py-1 gap-1"
                data-testid={`badge-discount-${sale.id}`}
              >
                <Zap className="h-3 w-3" />
                -{discountPercent}%
              </Badge>
              {isLowStock && !isSoldOut && (
                <Badge
                  className="bg-orange-500 text-white text-xs px-2 py-1 gap-1"
                  data-testid={`badge-low-stock-${sale.id}`}
                >
                  <Flame className="h-3 w-3" />
                  Only {remainingStock} left!
                </Badge>
              )}
            </div>

            {isEndingSoon && !isSoldOut && (
              <Badge
                className="absolute top-2 right-2 bg-red-600 text-white text-xs px-2 py-1 animate-pulse"
                data-testid={`badge-ending-soon-${sale.id}`}
              >
                Ending Soon!
              </Badge>
            )}

            {isSoldOut && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-lg">
                <Badge
                  variant="destructive"
                  className="text-sm px-4 py-2 font-bold"
                  data-testid={`badge-sold-out-${sale.id}`}
                >
                  SOLD OUT
                </Badge>
              </div>
            )}
          </div>

          {sale.product.category && (
            <Badge variant="secondary" className="mb-2 text-xs">
              {sale.product.category}
            </Badge>
          )}

          <h3
            className="text-sm font-medium line-clamp-2 mb-3 min-h-[2.5rem]"
            title={sale.product.title}
            data-testid={`text-title-${sale.id}`}
          >
            {sale.product.title}
          </h3>

          <div className="flex items-baseline gap-2 mb-3">
            <span
              className="text-xl font-bold text-red-500 dark:text-red-400"
              data-testid={`text-sale-price-${sale.id}`}
            >
              ₦{sale.salePrice.toLocaleString()}
            </span>
            <span
              className="text-sm text-muted-foreground line-through"
              data-testid={`text-original-price-${sale.id}`}
            >
              ₦{sale.originalPrice.toLocaleString()}
            </span>
          </div>

          <div className="space-y-2 mb-4">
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

          <div className="flex items-center justify-between gap-2 mb-4">
            <CountdownTimer endTime={sale.endTime} />
          </div>

          {!isSoldOut && (
            <Button
              size="sm"
              className="w-full gap-2 bg-red-500 hover:bg-red-600 text-white"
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

function FlashSaleCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-4">
        <Skeleton className="aspect-square rounded-lg mb-3" />
        <Skeleton className="h-4 w-16 mb-2" />
        <Skeleton className="h-10 w-full mb-3" />
        <Skeleton className="h-6 w-24 mb-3" />
        <Skeleton className="h-2 w-full mb-2" />
        <Skeleton className="h-4 w-full mb-4" />
        <Skeleton className="h-9 w-full" />
      </CardContent>
    </Card>
  );
}

export default function FlashSalesPage() {
  const [sortBy, setSortBy] = useState<"ending" | "discount" | "popular">("ending");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  
  const flashSales = useMemo(() => generateMockFlashSales(), []);
  
  const categories = useMemo(() => {
    const cats = new Set(flashSales.map(s => s.product.category).filter((c): c is string => !!c));
    return ["all", ...Array.from(cats)];
  }, [flashSales]);

  const filteredAndSortedSales = useMemo(() => {
    let sales = [...flashSales].filter(sale => {
      const timeLeft = calculateTimeRemaining(sale.endTime);
      return !timeLeft.isExpired;
    });

    if (filterCategory !== "all") {
      sales = sales.filter(s => s.product.category === filterCategory);
    }

    switch (sortBy) {
      case "ending":
        sales.sort((a, b) => a.endTime.getTime() - b.endTime.getTime());
        break;
      case "discount":
        sales.sort((a, b) => {
          const discountA = (a.originalPrice - a.salePrice) / a.originalPrice;
          const discountB = (b.originalPrice - b.salePrice) / b.originalPrice;
          return discountB - discountA;
        });
        break;
      case "popular":
        sales.sort((a, b) => b.sold - a.sold);
        break;
    }

    return sales;
  }, [flashSales, sortBy, filterCategory]);

  const stats = useMemo(() => {
    const active = flashSales.filter(s => !calculateTimeRemaining(s.endTime).isExpired);
    const totalSaved = active.reduce((acc, s) => acc + (s.originalPrice - s.salePrice) * s.sold, 0);
    const totalSold = active.reduce((acc, s) => acc + s.sold, 0);
    return { activeDeals: active.length, totalSaved, totalSold };
  }, [flashSales]);

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-r from-red-500 via-red-600 to-orange-500 text-white">
        <div className="container max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-6">
            <Link href="/">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center h-12 w-12 rounded-full bg-white/20 backdrop-blur">
                <Zap className="h-7 w-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold" data-testid="text-page-title">Flash Sales</h1>
                  <Badge className="bg-white/20 text-white border-0 animate-pulse">
                    <Flame className="h-3 w-3 mr-1" />
                    LIVE
                  </Badge>
                </div>
                <p className="text-white/80 text-sm">Limited time deals - Up to 60% off!</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Card className="bg-white/10 backdrop-blur border-0">
              <CardContent className="p-4 text-center">
                <TrendingUp className="h-6 w-6 mx-auto mb-2 text-white/80" />
                <p className="text-2xl font-bold">{stats.activeDeals}</p>
                <p className="text-xs text-white/70">Active Deals</p>
              </CardContent>
            </Card>
            <Card className="bg-white/10 backdrop-blur border-0">
              <CardContent className="p-4 text-center">
                <Zap className="h-6 w-6 mx-auto mb-2 text-white/80" />
                <p className="text-2xl font-bold">{stats.totalSold}</p>
                <p className="text-xs text-white/70">Items Sold</p>
              </CardContent>
            </Card>
            <Card className="bg-white/10 backdrop-blur border-0">
              <CardContent className="p-4 text-center">
                <Timer className="h-6 w-6 mx-auto mb-2 text-white/80" />
                <p className="text-2xl font-bold">₦{(stats.totalSaved / 1000).toFixed(0)}k</p>
                <p className="text-xs text-white/70">Total Saved</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <div className="container max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <p className="text-sm text-muted-foreground">
            Showing {filteredAndSortedSales.length} flash deals
          </p>
          
          <div className="flex items-center gap-2">
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-[140px]" data-testid="select-category">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat === "all" ? "All Categories" : cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
              <SelectTrigger className="w-[140px]" data-testid="select-sort">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ending">Ending Soon</SelectItem>
                <SelectItem value="discount">Biggest Discount</SelectItem>
                <SelectItem value="popular">Most Popular</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filteredAndSortedSales.length === 0 ? (
          <div className="text-center py-16">
            <Zap className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h2 className="text-xl font-semibold mb-2">No Flash Sales Available</h2>
            <p className="text-muted-foreground mb-6">
              Check back later for amazing deals!
            </p>
            <Link href="/">
              <Button data-testid="button-browse-products">
                Browse Products
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredAndSortedSales.map((sale) => (
              <FlashSaleCard key={sale.id} sale={sale} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
