import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Zap,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Clock,
  Package,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format, formatDistanceToNow, isAfter, isBefore, addDays } from "date-fns";

interface Product {
  id: string;
  title: string;
  price: string;
  images: string[];
  category?: string;
}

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
  product: Product;
}

function getFlashSaleStatus(sale: FlashSale): { label: string; variant: "default" | "secondary" | "destructive" | "outline" } {
  const now = new Date();
  const startTime = new Date(sale.startTime);
  const endTime = new Date(sale.endTime);

  if (!sale.isActive) return { label: "Inactive", variant: "outline" };
  if (isBefore(now, startTime)) return { label: "Upcoming", variant: "secondary" };
  if (isAfter(now, endTime)) return { label: "Ended", variant: "destructive" };
  if (sale.sold >= sale.quantity) return { label: "Sold Out", variant: "destructive" };
  return { label: "Active", variant: "default" };
}

export function FlashSalesTab() {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedSale, setSelectedSale] = useState<FlashSale | null>(null);

  const { data: flashSales, isLoading } = useQuery<FlashSale[]>({
    queryKey: ["/api/flash-sales/all"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: flashSalesStatus, isLoading: isStatusLoading } = useQuery<{ enabled: boolean }>({
    queryKey: ["/api/admin/flash-sales/status"],
  });

  const toggleMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/admin/flash-sales/toggle");
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/flash-sales/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/flash-sales"] });
      toast({ 
        title: data.enabled ? "Flash Sales Enabled" : "Flash Sales Disabled",
        description: data.message
      });
    },
    onError: (error: any) => {
      toast({ title: "Failed to toggle flash sales", description: error.message, variant: "destructive" });
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/flash-sales", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/flash-sales/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/flash-sales"] });
      setIsCreateOpen(false);
      toast({ title: "Flash sale created successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Failed to create flash sale", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return await apiRequest("PATCH", `/api/flash-sales/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/flash-sales/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/flash-sales"] });
      setIsEditOpen(false);
      setSelectedSale(null);
      toast({ title: "Flash sale updated successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Failed to update flash sale", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/flash-sales/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/flash-sales/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/flash-sales"] });
      setDeleteId(null);
      toast({ title: "Flash sale deleted" });
    },
    onError: (error: any) => {
      toast({ title: "Failed to delete flash sale", description: error.message, variant: "destructive" });
    },
  });

  const handleEdit = (sale: FlashSale) => {
    setSelectedSale(sale);
    setIsEditOpen(true);
  };

  const activeCount = flashSales?.filter(s => {
    const now = new Date();
    return s.isActive && new Date(s.startTime) <= now && new Date(s.endTime) > now;
  }).length ?? 0;

  const upcomingCount = flashSales?.filter(s => {
    const now = new Date();
    return s.isActive && new Date(s.startTime) > now;
  }).length ?? 0;

  const totalRevenue = flashSales?.reduce((sum, s) => {
    return sum + (parseFloat(s.salePrice) * s.sold);
  }, 0) ?? 0;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  const isFlashSalesEnabled = flashSalesStatus?.enabled ?? true;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Zap className="h-5 w-5 text-amber-500" />
            Flash Sales Management
          </h2>
          <p className="text-sm text-muted-foreground">
            Create and manage time-limited special offers
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-flash-sale">
          <Plus className="h-4 w-4 mr-2" />
          Create Flash Sale
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${isFlashSalesEnabled ? 'bg-green-100 dark:bg-green-900/30' : 'bg-muted'}`}>
                <Zap className={`h-5 w-5 ${isFlashSalesEnabled ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}`} />
              </div>
              <div>
                <h3 className="font-medium">Flash Sales Enabled</h3>
                <p className="text-sm text-muted-foreground">
                  {isFlashSalesEnabled 
                    ? "Flash sales are visible to all users" 
                    : "Flash sales are hidden from users"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {toggleMutation.isPending && (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              )}
              <Switch
                checked={isFlashSalesEnabled}
                onCheckedChange={() => toggleMutation.mutate()}
                disabled={isStatusLoading || toggleMutation.isPending}
                data-testid="switch-flash-sales-enabled"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Sales</CardTitle>
            <Zap className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <Package className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{flashSales?.length ?? 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(totalRevenue)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          {flashSales?.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No flash sales yet. Create your first one!</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {flashSales?.map((sale) => {
                  const status = getFlashSaleStatus(sale);
                  const soldPercentage = (sale.sold / sale.quantity) * 100;
                  const discount = Math.round(
                    ((parseFloat(sale.originalPrice) - parseFloat(sale.salePrice)) / parseFloat(sale.originalPrice)) * 100
                  );

                  return (
                    <TableRow key={sale.id} data-testid={`row-flash-sale-${sale.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {sale.product?.images?.[0] && (
                            <img
                              src={sale.product.images[0]}
                              alt={sale.product.title}
                              className="h-10 w-10 rounded object-cover"
                            />
                          )}
                          <div>
                            <p className="font-medium truncate max-w-[200px]">{sale.product?.title}</p>
                            <Badge variant="secondary" className="text-xs">
                              {discount}% OFF
                            </Badge>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(parseFloat(sale.salePrice))}
                          </p>
                          <p className="text-xs text-muted-foreground line-through">
                            {new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(parseFloat(sale.originalPrice))}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p>{format(new Date(sale.startTime), "MMM d, h:mm a")}</p>
                          <p className="text-muted-foreground">to {format(new Date(sale.endTime), "MMM d, h:mm a")}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <p className="text-sm">{sale.sold}/{sale.quantity} sold</p>
                          <Progress value={soldPercentage} className="h-1.5" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleEdit(sale)}
                            data-testid={`button-edit-flash-sale-${sale.id}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setDeleteId(sale.id)}
                            className="text-destructive"
                            data-testid={`button-delete-flash-sale-${sale.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <FlashSaleFormDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        products={products ?? []}
        onSubmit={(data) => createMutation.mutate(data)}
        isPending={createMutation.isPending}
      />

      {selectedSale && (
        <FlashSaleFormDialog
          key={selectedSale.id}
          open={isEditOpen}
          onOpenChange={(open) => {
            setIsEditOpen(open);
            if (!open) setSelectedSale(null);
          }}
          products={products ?? []}
          initialData={selectedSale}
          onSubmit={(data) => updateMutation.mutate({ id: selectedSale.id, data })}
          isPending={updateMutation.isPending}
        />
      )}

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Flash Sale</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this flash sale? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

interface FlashSaleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  products: Product[];
  initialData?: FlashSale;
  onSubmit: (data: any) => void;
  isPending: boolean;
}

function FlashSaleFormDialog({
  open,
  onOpenChange,
  products,
  initialData,
  onSubmit,
  isPending,
}: FlashSaleFormDialogProps) {
  const [productId, setProductId] = useState(initialData?.productId ?? "");
  const [salePrice, setSalePrice] = useState(initialData?.salePrice ?? "");
  const [originalPrice, setOriginalPrice] = useState(initialData?.originalPrice ?? "");
  const [quantity, setQuantity] = useState(String(initialData?.quantity ?? 10));
  const [startTime, setStartTime] = useState(
    initialData?.startTime
      ? format(new Date(initialData.startTime), "yyyy-MM-dd'T'HH:mm")
      : format(new Date(), "yyyy-MM-dd'T'HH:mm")
  );
  const [endTime, setEndTime] = useState(
    initialData?.endTime
      ? format(new Date(initialData.endTime), "yyyy-MM-dd'T'HH:mm")
      : format(addDays(new Date(), 1), "yyyy-MM-dd'T'HH:mm")
  );
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);

  const selectedProduct = products.find((p) => p.id === productId);

  const handleProductChange = (id: string) => {
    setProductId(id);
    const product = products.find((p) => p.id === id);
    if (product) {
      setOriginalPrice(product.price);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      productId,
      salePrice,
      originalPrice,
      quantity: parseInt(quantity),
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(endTime).toISOString(),
      isActive,
    });
  };

  const discount = salePrice && originalPrice
    ? Math.round(((parseFloat(originalPrice) - parseFloat(salePrice)) / parseFloat(originalPrice)) * 100)
    : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-amber-500" />
            {initialData ? "Edit Flash Sale" : "Create Flash Sale"}
          </DialogTitle>
          <DialogDescription>
            Set up a time-limited special offer for a product
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="product">Product</Label>
            <Select value={productId} onValueChange={handleProductChange} disabled={!!initialData}>
              <SelectTrigger data-testid="select-product">
                <SelectValue placeholder="Select a product" />
              </SelectTrigger>
              <SelectContent>
                {products.map((product) => (
                  <SelectItem key={product.id} value={product.id}>
                    {product.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedProduct && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              {selectedProduct.images?.[0] && (
                <img
                  src={selectedProduct.images[0]}
                  alt={selectedProduct.title}
                  className="h-12 w-12 rounded object-cover"
                />
              )}
              <div>
                <p className="font-medium text-sm">{selectedProduct.title}</p>
                <p className="text-xs text-muted-foreground">
                  Current price: {new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(parseFloat(selectedProduct.price))}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="originalPrice">Original Price</Label>
              <Input
                id="originalPrice"
                type="number"
                step="0.01"
                min="0"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                required
                data-testid="input-original-price"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="salePrice">
                Sale Price
                {discount > 0 && (
                  <Badge variant="secondary" className="ml-2 text-xs">
                    {discount}% OFF
                  </Badge>
                )}
              </Label>
              <Input
                id="salePrice"
                type="number"
                step="0.01"
                min="0"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                required
                data-testid="input-sale-price"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">Available Quantity</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              data-testid="input-quantity"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time</Label>
              <Input
                id="startTime"
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
                data-testid="input-start-time"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">End Time</Label>
              <Input
                id="endTime"
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
                data-testid="input-end-time"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="isActive"
              checked={isActive}
              onCheckedChange={setIsActive}
              data-testid="switch-is-active"
            />
            <Label htmlFor="isActive">Active</Label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !productId} data-testid="button-submit-flash-sale">
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {initialData ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>{initialData ? "Update" : "Create"} Flash Sale</>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
