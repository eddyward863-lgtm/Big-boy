import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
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
  Megaphone,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Eye,
  MousePointer,
  TrendingUp,
  Pause,
  Play,
  X,
  BarChart3,
  Filter,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format, addDays } from "date-fns";

interface User {
  id: string;
  username: string;
  email: string;
  profileImageUrl?: string;
}

interface PromotedContent {
  id: string;
  contentType: "product" | "novel" | "entertainment" | "hostel" | "study_material" | "post";
  contentId: string;
  promotedBy: string;
  promotionType: "featured" | "spotlight" | "banner" | "boosted";
  title?: string;
  description?: string;
  imageUrl?: string;
  budget?: string;
  spent?: string;
  impressions: number;
  clicks: number;
  startsAt: string;
  expiresAt: string;
  targetLocation?: string;
  targetDepartments?: string[];
  status: "pending" | "active" | "paused" | "completed" | "cancelled";
  createdAt: string;
  promoter: User;
}

interface PromotionAnalytics {
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  ctr: number;
  conversionRate: number;
  events: Array<{
    id: string;
    eventType: string;
    userId?: string;
    createdAt: string;
  }>;
}

const CONTENT_TYPES = [
  { value: "product", label: "Product" },
  { value: "novel", label: "Novel" },
  { value: "entertainment", label: "Entertainment" },
  { value: "hostel", label: "Hostel" },
  { value: "study_material", label: "Study Material" },
  { value: "post", label: "Post" },
];

const PROMOTION_TYPES = [
  { value: "featured", label: "Featured" },
  { value: "spotlight", label: "Spotlight" },
  { value: "banner", label: "Banner" },
  { value: "boosted", label: "Boosted" },
];

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

function getStatusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "active":
      return "default";
    case "pending":
      return "secondary";
    case "paused":
      return "outline";
    case "completed":
      return "secondary";
    case "cancelled":
      return "destructive";
    default:
      return "outline";
  }
}

function getPromotionTypeColor(type: string): string {
  switch (type) {
    case "featured":
      return "text-amber-500";
    case "spotlight":
      return "text-purple-500";
    case "banner":
      return "text-blue-500";
    case "boosted":
      return "text-green-500";
    default:
      return "text-muted-foreground";
  }
}

export function PromotionsTab() {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedPromotion, setSelectedPromotion] = useState<PromotedContent | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [contentTypeFilter, setContentTypeFilter] = useState<string>("all");

  const { data: promotions, isLoading } = useQuery<PromotedContent[]>({
    queryKey: ["/api/admin/promotions", statusFilter, contentTypeFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (contentTypeFilter !== "all") params.set("contentType", contentTypeFilter);
      const response = await fetch(`/api/admin/promotions?${params.toString()}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch promotions");
      return response.json();
    },
  });

  const { data: analyticsData, isLoading: isAnalyticsLoading } = useQuery<PromotionAnalytics>({
    queryKey: ["/api/admin/promotions", selectedPromotion?.id, "analytics"],
    queryFn: async () => {
      if (!selectedPromotion) return null;
      const response = await fetch(`/api/admin/promotions/${selectedPromotion.id}/analytics`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch analytics");
      return response.json();
    },
    enabled: !!selectedPromotion && isAnalyticsOpen,
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/admin/promotions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/promotions"] });
      setIsCreateOpen(false);
      toast({ title: "Promotion created successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Failed to create promotion", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return await apiRequest("PATCH", `/api/admin/promotions/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/promotions"] });
      setIsEditOpen(false);
      setSelectedPromotion(null);
      toast({ title: "Promotion updated successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Failed to update promotion", description: error.message, variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return await apiRequest("PATCH", `/api/admin/promotions/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/promotions"] });
      toast({ title: "Promotion status updated" });
    },
    onError: (error: any) => {
      toast({ title: "Failed to update status", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/admin/promotions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/promotions"] });
      setDeleteId(null);
      toast({ title: "Promotion deleted" });
    },
    onError: (error: any) => {
      toast({ title: "Failed to delete promotion", description: error.message, variant: "destructive" });
    },
  });

  const handleEdit = (promotion: PromotedContent) => {
    setSelectedPromotion(promotion);
    setIsEditOpen(true);
  };

  const handleViewAnalytics = (promotion: PromotedContent) => {
    setSelectedPromotion(promotion);
    setIsAnalyticsOpen(true);
  };

  const activeCount = promotions?.filter(p => p.status === "active").length ?? 0;
  const pendingCount = promotions?.filter(p => p.status === "pending").length ?? 0;
  const totalImpressions = promotions?.reduce((sum, p) => sum + p.impressions, 0) ?? 0;
  const totalClicks = promotions?.reduce((sum, p) => sum + p.clicks, 0) ?? 0;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-purple-500" />
            Promoted Content Management
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage all promoted content across the platform
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-promotion">
          <Plus className="h-4 w-4 mr-2" />
          Create Promotion
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Promotions</CardTitle>
            <Megaphone className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-active-count">{activeCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
            <Pause className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-pending-count">{pendingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Impressions</CardTitle>
            <Eye className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-impressions-count">
              {new Intl.NumberFormat().format(totalImpressions)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
            <MousePointer className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-clicks-count">
              {new Intl.NumberFormat().format(totalClicks)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <CardTitle className="text-base flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </CardTitle>
            <div className="flex items-center gap-3 flex-wrap">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]" data-testid="select-status-filter">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {STATUS_OPTIONS.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={contentTypeFilter} onValueChange={setContentTypeFilter}>
                <SelectTrigger className="w-[170px]" data-testid="select-content-type-filter">
                  <SelectValue placeholder="Content Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {CONTENT_TYPES.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {promotions?.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Megaphone className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No promotions found. Create your first one!</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Content</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Performance</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {promotions?.map((promotion) => {
                  const ctr = promotion.impressions > 0 
                    ? ((promotion.clicks / promotion.impressions) * 100).toFixed(1) 
                    : "0.0";

                  return (
                    <TableRow key={promotion.id} data-testid={`row-promotion-${promotion.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {promotion.imageUrl && (
                            <img
                              src={promotion.imageUrl}
                              alt={promotion.title || "Promotion"}
                              className="h-10 w-10 rounded object-cover"
                            />
                          )}
                          <div>
                            <p className="font-medium truncate max-w-[200px]">
                              {promotion.title || `${promotion.contentType} #${promotion.contentId.slice(0, 8)}`}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              {CONTENT_TYPES.find(t => t.value === promotion.contentType)?.label || promotion.contentType}
                            </Badge>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`font-medium ${getPromotionTypeColor(promotion.promotionType)}`}>
                          {PROMOTION_TYPES.find(t => t.value === promotion.promotionType)?.label || promotion.promotionType}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p>{format(new Date(promotion.startsAt), "MMM d, yyyy")}</p>
                          <p className="text-muted-foreground">to {format(new Date(promotion.expiresAt), "MMM d, yyyy")}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center gap-1">
                            <Eye className="h-3 w-3 text-muted-foreground" />
                            <span>{new Intl.NumberFormat().format(promotion.impressions)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MousePointer className="h-3 w-3 text-muted-foreground" />
                            <span>{new Intl.NumberFormat().format(promotion.clicks)}</span>
                            <span className="text-muted-foreground">({ctr}% CTR)</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(promotion.status)}>
                          {STATUS_OPTIONS.find(s => s.value === promotion.status)?.label || promotion.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleViewAnalytics(promotion)}
                            title="View Analytics"
                            data-testid={`button-analytics-${promotion.id}`}
                          >
                            <BarChart3 className="h-4 w-4" />
                          </Button>
                          {promotion.status === "pending" && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => statusMutation.mutate({ id: promotion.id, status: "active" })}
                              title="Approve"
                              data-testid={`button-approve-${promotion.id}`}
                            >
                              <Play className="h-4 w-4 text-green-500" />
                            </Button>
                          )}
                          {promotion.status === "active" && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => statusMutation.mutate({ id: promotion.id, status: "paused" })}
                              title="Pause"
                              data-testid={`button-pause-${promotion.id}`}
                            >
                              <Pause className="h-4 w-4 text-amber-500" />
                            </Button>
                          )}
                          {promotion.status === "paused" && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => statusMutation.mutate({ id: promotion.id, status: "active" })}
                              title="Resume"
                              data-testid={`button-resume-${promotion.id}`}
                            >
                              <Play className="h-4 w-4 text-green-500" />
                            </Button>
                          )}
                          {(promotion.status === "active" || promotion.status === "paused" || promotion.status === "pending") && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => statusMutation.mutate({ id: promotion.id, status: "cancelled" })}
                              title="Cancel"
                              data-testid={`button-cancel-${promotion.id}`}
                            >
                              <X className="h-4 w-4 text-destructive" />
                            </Button>
                          )}
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleEdit(promotion)}
                            data-testid={`button-edit-${promotion.id}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setDeleteId(promotion.id)}
                            className="text-destructive"
                            data-testid={`button-delete-${promotion.id}`}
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

      <PromotionFormDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSubmit={(data) => createMutation.mutate(data)}
        isPending={createMutation.isPending}
      />

      {selectedPromotion && (
        <PromotionFormDialog
          key={selectedPromotion.id}
          open={isEditOpen}
          onOpenChange={(open) => {
            setIsEditOpen(open);
            if (!open) setSelectedPromotion(null);
          }}
          initialData={selectedPromotion}
          onSubmit={(data) => updateMutation.mutate({ id: selectedPromotion.id, data })}
          isPending={updateMutation.isPending}
        />
      )}

      <Dialog open={isAnalyticsOpen} onOpenChange={(open) => {
        setIsAnalyticsOpen(open);
        if (!open) setSelectedPromotion(null);
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-purple-500" />
              Promotion Analytics
            </DialogTitle>
            <DialogDescription>
              Performance metrics for this promotion
            </DialogDescription>
          </DialogHeader>

          {isAnalyticsLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-20" />
              <Skeleton className="h-20" />
            </div>
          ) : analyticsData ? (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <Eye className="h-5 w-5 mx-auto mb-2 text-blue-500" />
                  <p className="text-2xl font-bold">{new Intl.NumberFormat().format(analyticsData.totalImpressions)}</p>
                  <p className="text-xs text-muted-foreground">Impressions</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <MousePointer className="h-5 w-5 mx-auto mb-2 text-purple-500" />
                  <p className="text-2xl font-bold">{new Intl.NumberFormat().format(analyticsData.totalClicks)}</p>
                  <p className="text-xs text-muted-foreground">Clicks</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/50">
                  <TrendingUp className="h-5 w-5 mx-auto mb-2 text-green-500" />
                  <p className="text-2xl font-bold">{new Intl.NumberFormat().format(analyticsData.totalConversions)}</p>
                  <p className="text-xs text-muted-foreground">Conversions</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg border">
                  <p className="text-sm text-muted-foreground mb-1">Click-Through Rate</p>
                  <p className="text-xl font-bold">{analyticsData.ctr.toFixed(2)}%</p>
                </div>
                <div className="p-4 rounded-lg border">
                  <p className="text-sm text-muted-foreground mb-1">Conversion Rate</p>
                  <p className="text-xl font-bold">{analyticsData.conversionRate.toFixed(2)}%</p>
                </div>
              </div>

              {analyticsData.events.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Recent Events</h4>
                  <div className="max-h-40 overflow-y-auto space-y-2">
                    {analyticsData.events.slice(0, 10).map((event) => (
                      <div key={event.id} className="flex items-center justify-between text-sm p-2 rounded bg-muted/30">
                        <Badge variant="outline" className="text-xs">
                          {event.eventType}
                        </Badge>
                        <span className="text-muted-foreground">
                          {format(new Date(event.createdAt), "MMM d, h:mm a")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No analytics data available</p>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Promotion</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this promotion? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              className="bg-destructive text-destructive-foreground"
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

interface PromotionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: PromotedContent;
  onSubmit: (data: any) => void;
  isPending: boolean;
}

function PromotionFormDialog({
  open,
  onOpenChange,
  initialData,
  onSubmit,
  isPending,
}: PromotionFormDialogProps) {
  const [contentType, setContentType] = useState(initialData?.contentType ?? "product");
  const [contentId, setContentId] = useState(initialData?.contentId ?? "");
  const [promotionType, setPromotionType] = useState(initialData?.promotionType ?? "featured");
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl ?? "");
  const [budget, setBudget] = useState(initialData?.budget ?? "");
  const [startsAt, setStartsAt] = useState(
    initialData?.startsAt
      ? format(new Date(initialData.startsAt), "yyyy-MM-dd")
      : format(new Date(), "yyyy-MM-dd")
  );
  const [expiresAt, setExpiresAt] = useState(
    initialData?.expiresAt
      ? format(new Date(initialData.expiresAt), "yyyy-MM-dd")
      : format(addDays(new Date(), 7), "yyyy-MM-dd")
  );
  const [targetLocation, setTargetLocation] = useState(initialData?.targetLocation ?? "");
  const [status, setStatus] = useState(initialData?.status ?? "pending");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      contentType,
      contentId,
      promotionType,
      title: title || undefined,
      description: description || undefined,
      imageUrl: imageUrl || undefined,
      budget: budget || undefined,
      targetLocation: targetLocation || undefined,
      startsAt: new Date(startsAt).toISOString(),
      expiresAt: new Date(expiresAt).toISOString(),
      status,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-purple-500" />
            {initialData ? "Edit Promotion" : "Create Promotion"}
          </DialogTitle>
          <DialogDescription>
            Set up a promotion for content on the platform
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Content Type</Label>
              <Select value={contentType} onValueChange={(v) => setContentType(v as any)} disabled={!!initialData}>
                <SelectTrigger data-testid="select-content-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {CONTENT_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Promotion Type</Label>
              <Select value={promotionType} onValueChange={(v) => setPromotionType(v as any)}>
                <SelectTrigger data-testid="select-promotion-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {PROMOTION_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contentId">Content ID</Label>
            <Input
              id="contentId"
              value={contentId}
              onChange={(e) => setContentId(e.target.value)}
              placeholder="Enter the content ID"
              required
              disabled={!!initialData}
              data-testid="input-content-id"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title (Optional)</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Custom promotion title"
              data-testid="input-title"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Promotion description"
              rows={2}
              data-testid="input-description"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageUrl">Image URL (Optional)</Label>
            <Input
              id="imageUrl"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              data-testid="input-image-url"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startsAt">Start Date</Label>
              <Input
                id="startsAt"
                type="date"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                required
                data-testid="input-starts-at"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expiresAt">End Date</Label>
              <Input
                id="expiresAt"
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                required
                data-testid="input-expires-at"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="budget">Budget (Optional)</Label>
              <Input
                id="budget"
                type="number"
                step="0.01"
                min="0"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="0.00"
                data-testid="input-budget"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="targetLocation">Location (Optional)</Label>
              <Input
                id="targetLocation"
                value={targetLocation}
                onChange={(e) => setTargetLocation(e.target.value)}
                placeholder="e.g., EKSU Campus"
                data-testid="input-target-location"
              />
            </div>
          </div>

          {initialData && (
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                <SelectTrigger data-testid="select-status">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} data-testid="button-submit-promotion">
              {isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
              {initialData ? "Update" : "Create"} Promotion
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
