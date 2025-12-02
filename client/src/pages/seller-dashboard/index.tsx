import { useEffect, useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar } from "recharts";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  TrendingUp,
  ShoppingBag,
  MessageSquare,
  DollarSign,
  Star,
  Package,
  Wallet,
  ArrowUpRight,
  Clock,
  ArrowRight,
  ListOrdered,
  Upload,
  FileSpreadsheet,
  X,
  Check,
  AlertCircle,
  Palmtree,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Link, useLocation } from "wouter";
import type { Product } from "@shared/schema";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDistanceToNow } from "date-fns";
import * as XLSX from "xlsx";

interface SellerStats {
  totalListings: number;
  activeListings: number;
  totalViews: number;
  totalInquiries: number;
  totalSales: number;
  totalRevenue: number;
  averageRating: number;
  totalReviews: number;
  pendingOrders: number;
  walletBalance: number;
  escrowBalance: number;
}

interface SalesData {
  date: string;
  sales: number;
  revenue: number;
}

interface TopProduct {
  id: string;
  title: string;
  images?: string[];
  price: string;
  views: number;
  inquiryCount?: number;
  salesCount: number;
  score: number;
}

interface Inquiry {
  id: string;
  content: string;
  createdAt: string;
  isRead: boolean;
  product: {
    id: string;
    title: string;
    images?: string[];
    price: string;
  } | null;
  sender: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
}

interface RecentOrder {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: string;
  sellerEarnings: string;
  createdAt: string;
  product: {
    id: string;
    title: string;
    images?: string[];
  } | null;
  buyer: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  } | null;
}

interface ParsedProduct {
  title: string;
  description: string;
  price: string;
  category: string;
  condition: string;
  location: string;
  negotiable: boolean;
  sizes?: string;
  colors?: string;
}

function BulkUploadDialog() {
  const [open, setOpen] = useState(false);
  const [parsedProducts, setParsedProducts] = useState<ParsedProduct[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const importMutation = useMutation({
    mutationFn: async (products: ParsedProduct[]) => {
      return await apiRequest("POST", "/api/products/bulk-import", { products });
    },
    onSuccess: (data: any) => {
      toast({
        title: "Import Complete",
        description: `Successfully imported ${data.imported} products. ${data.failed} failed.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/products/my-listings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/seller/stats"] });
      setOpen(false);
      setParsedProducts([]);
    },
    onError: (error: any) => {
      toast({
        title: "Import Failed",
        description: error.message || "Failed to import products",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    const fileExtension = file.name.split('.').pop()?.toLowerCase();

    if (!['csv', 'xlsx', 'xls'].includes(fileExtension || '')) {
      setError('Please upload a CSV or Excel file (.csv, .xlsx, .xls)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

        if (jsonData.length === 0) {
          setError('No data found in the file');
          return;
        }

        if (jsonData.length > 50) {
          setError('Maximum 50 products can be imported at once');
          return;
        }

        const products: ParsedProduct[] = jsonData.map((row) => ({
          title: row.title || row.name || row.productName || '',
          description: row.description || row.desc || '',
          price: String(row.price || '0'),
          category: row.category || row.categoryName || '',
          condition: row.condition || 'new',
          location: row.location || 'EKSU Campus',
          negotiable: row.negotiable === true || row.negotiable === 'yes' || row.negotiable === 'true',
          sizes: row.sizes || row.size || '',
          colors: row.colors || row.color || '',
        }));

        setParsedProducts(products);
      } catch (err: any) {
        setError('Failed to parse file: ' + (err.message || 'Unknown error'));
      }
    };
    reader.onerror = () => setError('Failed to read file');
    reader.readAsBinaryString(file);
  };

  const handleImport = () => {
    if (parsedProducts.length === 0) return;
    importMutation.mutate(parsedProducts);
  };

  const clearUpload = () => {
    setParsedProducts([]);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" data-testid="button-bulk-upload">
          <Upload className="mr-2 h-4 w-4" />
          Bulk Upload
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Bulk Product Upload
          </DialogTitle>
          <DialogDescription>
            Upload a CSV or Excel file with your products. Required columns: title, price, category.
            Optional: description, condition, location, negotiable, sizes, colors
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-center w-full">
            <label
              htmlFor="bulk-upload-file"
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-md cursor-pointer hover-elevate transition-colors"
              data-testid="drop-zone-bulk-upload"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Click to upload CSV or Excel file
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Max 50 products per import
                </p>
              </div>
              <input
                id="bulk-upload-file"
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileUpload}
                data-testid="input-file-bulk-upload"
              />
            </label>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          {parsedProducts.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium">
                  Preview ({parsedProducts.length} products)
                </h4>
                <Button variant="ghost" size="sm" onClick={clearUpload} data-testid="button-clear-upload">
                  <X className="h-4 w-4 mr-1" />
                  Clear
                </Button>
              </div>

              <div className="max-h-60 overflow-y-auto border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-8">#</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedProducts.map((product, index) => {
                      const isValid = product.title.length >= 3 && parseFloat(product.price) > 0;
                      return (
                        <TableRow key={index} data-testid={`row-preview-${index}`}>
                          <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                          <TableCell className="font-medium truncate max-w-[150px]">
                            {product.title || '-'}
                          </TableCell>
                          <TableCell>
                            {parseFloat(product.price) > 0 ? `₦${parseFloat(product.price).toLocaleString()}` : '-'}
                          </TableCell>
                          <TableCell>{product.category || '-'}</TableCell>
                          <TableCell>
                            {isValid ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-yellow-500" />
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} data-testid="button-cancel-bulk">
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={parsedProducts.length === 0 || importMutation.isPending}
            data-testid="button-confirm-import"
          >
            {importMutation.isPending ? "Importing..." : `Import ${parsedProducts.length} Products`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function StatsCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  testId,
}: {
  title: string;
  value: string | number;
  description?: string;
  icon: any;
  trend?: { value: number; positive: boolean };
  testId: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold" data-testid={testId}>
          {value}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
        {trend && (
          <div className={`flex items-center text-xs mt-1 ${trend.positive ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
            <ArrowUpRight className={`h-3 w-3 mr-1 ${!trend.positive ? "rotate-180" : ""}`} />
            {trend.value}% from last period
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SalesChart({ data, period }: { data: SalesData[]; period: string }) {
  const chartConfig = {
    sales: { label: "Sales", color: "hsl(var(--chart-1))" },
    revenue: { label: "Revenue", color: "hsl(var(--chart-2))" },
  };

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[200px] text-muted-foreground">
        No sales data available for this period
      </div>
    );
  }

  const formattedData = data.map((item) => ({
    ...item,
    dateLabel: new Date(item.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  }));

  return (
    <ChartContainer config={chartConfig} className="h-[200px] w-full">
      <AreaChart data={formattedData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
            <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
            <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" vertical={false} />
        <XAxis
          dataKey="dateLabel"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11 }}
          interval="preserveStartEnd"
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11 }}
          tickFormatter={(value) => `₦${value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}`}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(value) => `Date: ${value}`}
              formatter={(value, name) =>
                name === "revenue" ? `₦${Number(value).toLocaleString()}` : value
              }
            />
          }
        />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="hsl(var(--chart-2))"
          fillOpacity={1}
          fill="url(#colorRevenue)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="sales"
          stroke="hsl(var(--chart-1))"
          fillOpacity={1}
          fill="url(#colorSales)"
          strokeWidth={2}
        />
      </AreaChart>
    </ChartContainer>
  );
}

function TopProductsList({ products }: { products: TopProduct[] }) {
  if (!products || products.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>No products to display</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {products.map((product, index) => (
        <Link
          key={product.id}
          href={`/products/${product.id}`}
          className="flex items-center gap-4 p-2 rounded-md hover-elevate"
          data-testid={`link-top-product-${product.id}`}
        >
          <div className="flex items-center justify-center h-6 w-6 rounded-full bg-muted text-xs font-medium">
            {index + 1}
          </div>
          <img
            src={product.images?.[0] || "/placeholder-product.png"}
            alt={product.title}
            className="h-10 w-10 rounded object-cover"
            loading="lazy"
          />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{product.title}</p>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {product.views || 0}
              </span>
              <span className="flex items-center gap-1">
                <MessageSquare className="h-3 w-3" />
                {product.inquiryCount || 0}
              </span>
              <span className="flex items-center gap-1">
                <ShoppingBag className="h-3 w-3" />
                {product.salesCount || 0}
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="font-medium text-sm">₦{parseFloat(product.price).toLocaleString()}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

function RecentInquiriesList({ inquiries }: { inquiries: Inquiry[] }) {
  const [, navigate] = useLocation();

  if (!inquiries || inquiries.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>No recent inquiries</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {inquiries.map((inquiry) => (
        <div
          key={inquiry.id}
          className="flex items-start gap-3 p-2 rounded-md hover-elevate cursor-pointer"
          onClick={() => navigate(`/messages?userId=${inquiry.sender.id}`)}
          data-testid={`link-inquiry-${inquiry.id}`}
        >
          <Avatar className="h-8 w-8">
            <AvatarImage src={inquiry.sender.profileImageUrl || undefined} />
            <AvatarFallback>
              {inquiry.sender.firstName?.[0] || "U"}
              {inquiry.sender.lastName?.[0] || ""}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-medium text-sm">
                {inquiry.sender.firstName} {inquiry.sender.lastName}
              </p>
              {!inquiry.isRead && (
                <Badge variant="default" className="text-xs px-1 py-0">New</Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground line-clamp-1">
              {inquiry.content}
            </p>
            {inquiry.product && (
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <Package className="h-3 w-3" />
                <span className="truncate">{inquiry.product.title}</span>
              </p>
            )}
          </div>
          <div className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatDistanceToNow(new Date(inquiry.createdAt), { addSuffix: true })}
          </div>
        </div>
      ))}
    </div>
  );
}

function RecentOrdersList({ orders }: { orders: RecentOrder[] }) {
  if (!orders || orders.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <ListOrdered className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>No recent orders</p>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
      case "delivered":
      case "buyer_confirmed":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "cancelled":
      case "refunded":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      case "pending":
      case "paid":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <Link
          key={order.id}
          href={`/orders/${order.id}`}
          className="flex items-center gap-3 p-2 rounded-md hover-elevate"
          data-testid={`link-order-${order.id}`}
        >
          {order.product ? (
            <img
              src={order.product.images?.[0] || "/placeholder-product.png"}
              alt={order.product.title}
              className="h-10 w-10 rounded object-cover"
              loading="lazy"
            />
          ) : (
            <div className="h-10 w-10 rounded bg-muted flex items-center justify-center">
              <Package className="h-5 w-5 text-muted-foreground" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">
              {order.product?.title || `Order #${order.orderNumber}`}
            </p>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-1.5 py-0.5 rounded ${getStatusColor(order.status)}`}>
                {order.status.replace("_", " ")}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })}
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="font-medium text-sm">₦{parseFloat(order.sellerEarnings).toLocaleString()}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
      {[...Array(5)].map((_, i) => (
        <Card key={i}>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-8 w-20 mb-1" />
            <Skeleton className="h-3 w-32" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function SellerDashboard() {
  const { user, isLoading: authLoading, isSeller } = useAuth();
  const { toast } = useToast();
  const [salesPeriod, setSalesPeriod] = useState("7");

  const { data: vacationModeData } = useQuery<{ enabled: boolean; endDate: string | null; message: string | null }>({
    queryKey: ["/api/users/me/vacation-mode"],
    enabled: isSeller,
  });
  const vacationMode = vacationModeData?.enabled ?? false;

  const vacationModeMutation = useMutation({
    mutationFn: async (enabled: boolean) => {
      return await apiRequest("PUT", "/api/users/me/vacation-mode", { enabled });
    },
    onSuccess: (_, enabled) => {
      queryClient.setQueryData(["/api/users/me/vacation-mode"], { enabled, endDate: null, message: null });
      queryClient.invalidateQueries({ queryKey: ["/api/products/my-listings"] });
      toast({
        title: enabled ? "Vacation Mode Enabled" : "Vacation Mode Disabled",
        description: enabled 
          ? "Your products are now hidden from buyers. Enjoy your break!" 
          : "Your products are now visible to buyers again.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update vacation mode",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (!authLoading && !isSeller) {
      toast({
        title: "Access Denied",
        description: "You need to be a seller to access this page",
        variant: "destructive",
      });
      window.location.href = "/";
    }
  }, [authLoading, isSeller, toast]);

  const { data: stats, isLoading: statsLoading } = useQuery<SellerStats>({
    queryKey: ["/api/seller/stats"],
    enabled: isSeller,
  });

  const { data: salesData, isLoading: salesLoading } = useQuery<SalesData[]>({
    queryKey: ["/api/seller/sales", salesPeriod],
    enabled: isSeller,
  });

  const { data: topProducts, isLoading: topProductsLoading } = useQuery<TopProduct[]>({
    queryKey: ["/api/seller/top-products"],
    enabled: isSeller,
  });

  const { data: inquiries, isLoading: inquiriesLoading } = useQuery<Inquiry[]>({
    queryKey: ["/api/seller/recent-inquiries"],
    enabled: isSeller,
  });

  const { data: recentOrders, isLoading: ordersLoading } = useQuery<RecentOrder[]>({
    queryKey: ["/api/seller/recent-orders"],
    enabled: isSeller,
  });

  const { data: products, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products/my-listings"],
    enabled: isSeller,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/products/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products/my-listings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/seller/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/seller/top-products"] });
      toast({
        title: "Success",
        description: "Product deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete product",
        variant: "destructive",
      });
    },
  });

  if (authLoading || !user) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-8">
        <Skeleton className="h-10 w-64" />
        <StatsSkeleton />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-dashboard-title">Seller Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user.firstName}! Here&apos;s how your store is performing.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-2 rounded-md border bg-card">
            <Palmtree className={`h-4 w-4 ${vacationMode ? 'text-amber-500' : 'text-muted-foreground'}`} />
            <Label htmlFor="vacation-mode" className="text-sm cursor-pointer">Vacation</Label>
            <Switch
              id="vacation-mode"
              checked={vacationMode}
              onCheckedChange={(checked) => vacationModeMutation.mutate(checked)}
              disabled={vacationModeMutation.isPending}
              data-testid="switch-vacation-mode"
            />
          </div>
          <BulkUploadDialog />
          <Button variant="outline" asChild data-testid="button-view-products">
            <Link href="/products">
              <Package className="mr-2 h-4 w-4" />
              View Products
            </Link>
          </Button>
          <Button asChild data-testid="button-create-listing">
            <Link href="/products/new">
              <Plus className="mr-2 h-4 w-4" />
              New Listing
            </Link>
          </Button>
        </div>
      </div>

      {vacationMode && (
        <Card className="border-amber-500/50 bg-amber-50/50 dark:bg-amber-900/10">
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                <Palmtree className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-amber-800 dark:text-amber-200">Vacation Mode Active</h3>
                <p className="text-sm text-amber-600 dark:text-amber-400">
                  Your products are temporarily hidden from buyers. Toggle off when you're back!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {statsLoading ? (
        <StatsSkeleton />
      ) : stats ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          <StatsCard
            title="Total Revenue"
            value={`₦${stats.totalRevenue.toLocaleString()}`}
            description={`From ${stats.totalSales} completed sales`}
            icon={DollarSign}
            testId="stat-total-revenue"
          />
          <StatsCard
            title="Active Listings"
            value={stats.activeListings}
            description={`of ${stats.totalListings} total listings`}
            icon={Package}
            testId="stat-active-listings"
          />
          <StatsCard
            title="Total Views"
            value={stats.totalViews.toLocaleString()}
            description="Across all products"
            icon={Eye}
            testId="stat-total-views"
          />
          <StatsCard
            title="Average Rating"
            value={stats.averageRating > 0 ? `${stats.averageRating}/5` : "N/A"}
            description={`From ${stats.totalReviews} reviews`}
            icon={Star}
            testId="stat-average-rating"
          />
          <StatsCard
            title="Wallet Balance"
            value={`₦${stats.walletBalance.toLocaleString()}`}
            description={stats.escrowBalance > 0 ? `₦${stats.escrowBalance.toLocaleString()} in escrow` : "Available for withdrawal"}
            icon={Wallet}
            testId="stat-wallet-balance"
          />
        </div>
      ) : null}

      {stats && stats.pendingOrders > 0 && (
        <Card className="border-yellow-500/50 bg-yellow-50/50 dark:bg-yellow-900/10">
          <CardContent className="py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="font-medium">
                    You have {stats.pendingOrders} pending order{stats.pendingOrders > 1 ? "s" : ""}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Orders waiting for your action
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" asChild data-testid="button-view-pending-orders">
                <Link href="/orders?status=pending">
                  View Orders
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg">Sales Overview</CardTitle>
              <CardDescription>
                Your sales and revenue for the last {salesPeriod} days
              </CardDescription>
            </div>
            <Select value={salesPeriod} onValueChange={setSalesPeriod}>
              <SelectTrigger className="w-[100px]" data-testid="select-sales-period">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 days</SelectItem>
                <SelectItem value="14">14 days</SelectItem>
                <SelectItem value="30">30 days</SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            {salesLoading ? (
              <Skeleton className="h-[200px]" />
            ) : (
              <SalesChart data={salesData || []} period={salesPeriod} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top Performing Products</CardTitle>
            <CardDescription>
              Your best products by views, inquiries, and sales
            </CardDescription>
          </CardHeader>
          <CardContent>
            {topProductsLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-6 w-6 rounded-full" />
                    <Skeleton className="h-10 w-10 rounded" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-32 mb-1" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            ) : (
              <TopProductsList products={topProducts || []} />
            )}
          </CardContent>
          <CardFooter>
            <Button variant="ghost" size="sm" className="w-full" asChild data-testid="button-view-all-products">
              <Link href="/seller-dashboard/products">
                View All Products
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Inquiries</CardTitle>
            <CardDescription>
              Messages from potential buyers about your products
            </CardDescription>
          </CardHeader>
          <CardContent>
            {inquiriesLoading ? (
              <div className="space-y-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-24 mb-1" />
                      <Skeleton className="h-3 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <RecentInquiriesList inquiries={inquiries || []} />
            )}
          </CardContent>
          <CardFooter>
            <Button variant="ghost" size="sm" className="w-full" asChild data-testid="button-view-all-messages">
              <Link href="/messages">
                View All Messages
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Orders</CardTitle>
            <CardDescription>
              Latest orders and their status
            </CardDescription>
          </CardHeader>
          <CardContent>
            {ordersLoading ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-32 mb-1" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            ) : (
              <RecentOrdersList orders={recentOrders || []} />
            )}
          </CardContent>
          <CardFooter>
            <Button variant="ghost" size="sm" className="w-full" asChild data-testid="button-view-all-orders">
              <Link href="/orders">
                View All Orders
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks to manage your store</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2" asChild data-testid="button-quick-add-product">
              <Link href="/products/new">
                <Plus className="h-5 w-5" />
                <span>Add Product</span>
              </Link>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2" asChild data-testid="button-quick-view-products">
              <Link href="/products">
                <Package className="h-5 w-5" />
                <span>View Products</span>
              </Link>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2" asChild data-testid="button-quick-orders">
              <Link href="/orders">
                <ShoppingBag className="h-5 w-5" />
                <span>Manage Orders</span>
              </Link>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2" asChild data-testid="button-quick-messages">
              <Link href="/messages">
                <MessageSquare className="h-5 w-5" />
                <span>Messages</span>
              </Link>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col items-center gap-2" asChild data-testid="button-quick-withdraw">
              <Link href="/wallet">
                <Wallet className="h-5 w-5" />
                <span>Withdraw Earnings</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>My Listings</CardTitle>
          <CardDescription>Manage all your product listings</CardDescription>
        </CardHeader>
        <CardContent>
          {productsLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : products && products.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.slice(0, 10).map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <img
                            src={product.images?.[0] || "/placeholder-product.png"}
                            alt={product.title}
                            className="h-12 w-12 rounded object-cover"
                            loading="lazy"
                          />
                          <div>
                            <p className="font-medium line-clamp-1" data-testid={`text-product-title-${product.id}`}>
                              {product.title}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {product.condition}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium" data-testid={`text-product-price-${product.id}`}>
                        ₦{parseFloat(product.price as string).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant={product.isAvailable ? "default" : "secondary"}>
                          {product.isAvailable ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>{product.views || 0}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            asChild
                            data-testid={`button-view-${product.id}`}
                          >
                            <Link href={`/products/${product.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            asChild
                            data-testid={`button-edit-${product.id}`}
                          >
                            <Link href={`/products/${product.id}/edit`}>
                              <Edit className="h-4 w-4" />
                            </Link>
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                data-testid={`button-delete-${product.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Listing</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete this listing? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteMutation.mutate(product.id)}
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium">No listings yet</p>
              <p className="text-sm text-muted-foreground mt-2 mb-4">
                Start selling by creating your first listing
              </p>
              <Button asChild>
                <Link href="/products/new">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Listing
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
        {products && products.length > 10 && (
          <CardFooter>
            <Button variant="ghost" size="sm" className="w-full" asChild>
              <Link href="/seller-dashboard/products">
                View All {products.length} Products
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
