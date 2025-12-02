import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Film,
  Play,
  Star,
  Eye,
  Heart,
  Plus,
  Search,
  MoreVertical,
  Check,
  X,
  Trash2,
  Edit,
  Sparkles,
  TrendingUp,
  Clock,
  FileVideo,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

interface MediaItem {
  id: string;
  uploaderId: string;
  title: string;
  slug: string;
  description: string | null;
  type: "movie" | "anime" | "series" | "documentary";
  coverUrl: string | null;
  bannerUrl: string | null;
  trailerUrl: string | null;
  genres: string[];
  language: string;
  subtitleLanguages: string[];
  releaseYear: number | null;
  duration: number | null;
  rating: string | null;
  imdbRating: string | null;
  status: "pending" | "approved" | "rejected";
  quality: "480p" | "720p" | "1080p" | "4K";
  viewsCount: number;
  downloadsCount: number;
  likesCount: number;
  commentsCount: number;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
  uploader?: {
    id: string;
    firstName: string;
    lastName: string;
    profileImageUrl: string | null;
  };
}

interface MediaStats {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  featured: number;
  byType: {
    movie: number;
    anime: number;
    series: number;
    documentary: number;
  };
  totalViews: number;
  totalLikes: number;
}

interface MediaResponse {
  media: MediaItem[];
  total: number;
  page: number;
  totalPages: number;
}

const mediaFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required").regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  description: z.string().optional(),
  type: z.enum(["movie", "anime", "series", "documentary"]),
  coverUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  bannerUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  trailerUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  genres: z.string().optional(),
  language: z.string().default("English"),
  releaseYear: z.string().optional(),
  duration: z.string().optional(),
  imdbRating: z.string().optional(),
  quality: z.enum(["480p", "720p", "1080p", "4K"]).default("720p"),
  isFeatured: z.boolean().default(false),
  status: z.enum(["pending", "approved", "rejected"]).default("approved"),
});

type MediaFormValues = z.infer<typeof mediaFormSchema>;

const AVAILABLE_GENRES = [
  "Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary", "Drama",
  "Fantasy", "Horror", "Mystery", "Romance", "Sci-Fi", "Thriller", "War", "Western",
  "Slice of Life", "Sports", "Supernatural", "Mecha", "Isekai", "Shounen", "Seinen"
];

export function EntertainmentTab() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingMedia, setEditingMedia] = useState<MediaItem | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState<MediaItem | null>(null);

  const { data: mediaResponse, isLoading: mediaLoading } = useQuery<MediaResponse>({
    queryKey: ["/api/admin/media", typeFilter, statusFilter, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (typeFilter !== "all") params.set("type", typeFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (searchQuery) params.set("search", searchQuery);
      params.set("limit", "50");
      const res = await fetch(`/api/admin/media?${params.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch media");
      return res.json();
    },
  });

  const { data: stats, isLoading: statsLoading } = useQuery<MediaStats>({
    queryKey: ["/api/admin/media/stats"],
  });

  const form = useForm<MediaFormValues>({
    resolver: zodResolver(mediaFormSchema),
    defaultValues: {
      title: "",
      slug: "",
      description: "",
      type: "movie",
      coverUrl: "",
      bannerUrl: "",
      trailerUrl: "",
      genres: "",
      language: "English",
      releaseYear: "",
      duration: "",
      imdbRating: "",
      quality: "720p",
      isFeatured: false,
      status: "approved",
    },
  });

  const createMediaMutation = useMutation({
    mutationFn: async (data: MediaFormValues) => {
      const payload = {
        ...data,
        genres: data.genres ? data.genres.split(",").map(g => g.trim()).filter(Boolean) : [],
        releaseYear: data.releaseYear ? parseInt(data.releaseYear) : null,
        duration: data.duration ? parseInt(data.duration) : null,
        coverUrl: data.coverUrl || null,
        bannerUrl: data.bannerUrl || null,
        trailerUrl: data.trailerUrl || null,
      };
      return await apiRequest("POST", "/api/admin/media", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/media"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/media/stats"] });
      toast({ title: "Success", description: "Media created successfully" });
      setShowCreateDialog(false);
      form.reset();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateMediaMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: MediaFormValues }) => {
      const payload = {
        ...data,
        genres: data.genres ? data.genres.split(",").map(g => g.trim()).filter(Boolean) : [],
        releaseYear: data.releaseYear ? parseInt(data.releaseYear) : null,
        duration: data.duration ? parseInt(data.duration) : null,
        coverUrl: data.coverUrl || null,
        bannerUrl: data.bannerUrl || null,
        trailerUrl: data.trailerUrl || null,
      };
      return await apiRequest("PATCH", `/api/admin/media/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/media"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/media/stats"] });
      toast({ title: "Success", description: "Media updated successfully" });
      setEditingMedia(null);
      form.reset();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMediaMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/admin/media/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/media"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/media/stats"] });
      toast({ title: "Success", description: "Media deleted successfully" });
      setShowDeleteDialog(null);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return await apiRequest("PATCH", `/api/admin/media/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/media"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/media/stats"] });
      toast({ title: "Success", description: "Status updated successfully" });
    },
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: async ({ id, isFeatured }: { id: string; isFeatured: boolean }) => {
      return await apiRequest("PATCH", `/api/admin/media/${id}/featured`, { isFeatured });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/media"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/media/stats"] });
      toast({ title: "Success", description: "Featured status updated" });
    },
  });

  const openEditDialog = (media: MediaItem) => {
    setEditingMedia(media);
    form.reset({
      title: media.title,
      slug: media.slug,
      description: media.description || "",
      type: media.type,
      coverUrl: media.coverUrl || "",
      bannerUrl: media.bannerUrl || "",
      trailerUrl: media.trailerUrl || "",
      genres: media.genres?.join(", ") || "",
      language: media.language || "English",
      releaseYear: media.releaseYear?.toString() || "",
      duration: media.duration?.toString() || "",
      imdbRating: media.imdbRating || "",
      quality: media.quality,
      isFeatured: media.isFeatured,
      status: media.status,
    });
  };

  const handleSubmit = (data: MediaFormValues) => {
    if (editingMedia) {
      updateMediaMutation.mutate({ id: editingMedia.id, data });
    } else {
      createMediaMutation.mutate(data);
    }
  };

  const generateSlug = () => {
    const title = form.getValues("title");
    if (title) {
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      form.setValue("slug", slug);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "movie": return <Film className="h-4 w-4" />;
      case "anime": return <Play className="h-4 w-4" />;
      case "series": return <FileVideo className="h-4 w-4" />;
      case "documentary": return <TrendingUp className="h-4 w-4" />;
      default: return <Film className="h-4 w-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge variant="default" className="bg-green-600">Approved</Badge>;
      case "pending":
        return <Badge variant="secondary">Pending</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {statsLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold">{stats?.total || 0}</div>
                <div className="text-xs text-muted-foreground">Total Media</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{stats?.approved || 0}</div>
                <div className="text-xs text-muted-foreground">Approved</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-yellow-600">{stats?.pending || 0}</div>
                <div className="text-xs text-muted-foreground">Pending</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">{stats?.featured || 0}</div>
                <div className="text-xs text-muted-foreground">Featured</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold">{(stats?.totalViews || 0).toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Total Views</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-pink-600">{(stats?.totalLikes || 0).toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Total Likes</div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Tabs defaultValue="all-media">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <TabsList>
            <TabsTrigger value="all-media">All Media</TabsTrigger>
            <TabsTrigger value="featured">Featured</TabsTrigger>
            <TabsTrigger value="pending">Pending Review</TabsTrigger>
          </TabsList>
          <Button onClick={() => {
            form.reset();
            setShowCreateDialog(true);
          }} data-testid="button-add-media">
            <Plus className="h-4 w-4 mr-2" />
            Add Media
          </Button>
        </div>

        <TabsContent value="all-media" className="space-y-4">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Media Library</CardTitle>
              <CardDescription>Manage movies, anime, series, and documentaries</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4 mb-4">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search media..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-media"
                  />
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-[150px]" data-testid="select-type-filter">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="movie">Movies</SelectItem>
                    <SelectItem value="anime">Anime</SelectItem>
                    <SelectItem value="series">Series</SelectItem>
                    <SelectItem value="documentary">Documentary</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[150px]" data-testid="select-status-filter">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {mediaLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Media</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Featured</TableHead>
                        <TableHead className="text-right">Stats</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mediaResponse?.media?.map((item) => (
                        <TableRow key={item.id} data-testid={`row-media-${item.id}`}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              {item.coverUrl ? (
                                <img
                                  src={item.coverUrl}
                                  alt={item.title}
                                  className="h-12 w-9 object-cover rounded"
                                />
                              ) : (
                                <div className="h-12 w-9 bg-muted rounded flex items-center justify-center">
                                  {getTypeIcon(item.type)}
                                </div>
                              )}
                              <div>
                                <div className="font-medium">{item.title}</div>
                                <div className="text-xs text-muted-foreground">
                                  {item.releaseYear || "N/A"} {item.quality && `- ${item.quality}`}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="gap-1">
                              {getTypeIcon(item.type)}
                              {item.type}
                            </Badge>
                          </TableCell>
                          <TableCell>{getStatusBadge(item.status)}</TableCell>
                          <TableCell>
                            <Switch
                              checked={item.isFeatured}
                              onCheckedChange={(checked) =>
                                toggleFeaturedMutation.mutate({ id: item.id, isFeatured: checked })
                              }
                              data-testid={`switch-featured-${item.id}`}
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Eye className="h-3 w-3" />
                                {item.viewsCount}
                              </span>
                              <span className="flex items-center gap-1">
                                <Heart className="h-3 w-3" />
                                {item.likesCount}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" data-testid={`button-actions-${item.id}`}>
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => openEditDialog(item)}>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                {item.status !== "approved" && (
                                  <DropdownMenuItem
                                    onClick={() => updateStatusMutation.mutate({ id: item.id, status: "approved" })}
                                  >
                                    <Check className="h-4 w-4 mr-2 text-green-600" />
                                    Approve
                                  </DropdownMenuItem>
                                )}
                                {item.status !== "rejected" && (
                                  <DropdownMenuItem
                                    onClick={() => updateStatusMutation.mutate({ id: item.id, status: "rejected" })}
                                  >
                                    <X className="h-4 w-4 mr-2 text-red-600" />
                                    Reject
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => setShowDeleteDialog(item)}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                      {(!mediaResponse?.media || mediaResponse.media.length === 0) && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            No media found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="featured">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-yellow-500" />
                Featured Content
              </CardTitle>
              <CardDescription>Manage content displayed on the homepage carousel</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {mediaResponse?.media?.filter(m => m.isFeatured && m.status === "approved").map((item) => (
                  <Card key={item.id} className="overflow-hidden">
                    <div className="aspect-video relative">
                      {item.bannerUrl || item.coverUrl ? (
                        <img
                          src={item.bannerUrl || item.coverUrl || ""}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-muted flex items-center justify-center">
                          {getTypeIcon(item.type)}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <h3 className="font-semibold text-white">{item.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary">{item.type}</Badge>
                          {item.imdbRating && (
                            <span className="flex items-center gap-1 text-xs text-yellow-400">
                              <Star className="h-3 w-3 fill-current" />
                              {item.imdbRating}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {item.viewsCount}
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            {item.likesCount}
                          </span>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleFeaturedMutation.mutate({ id: item.id, isFeatured: false })}
                        >
                          Remove from Featured
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {mediaResponse?.media?.filter(m => m.isFeatured && m.status === "approved").length === 0 && (
                  <div className="col-span-full text-center py-12 text-muted-foreground">
                    No featured content. Toggle the Featured switch on media items to add them here.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-yellow-500" />
                Pending Review
              </CardTitle>
              <CardDescription>Review and approve or reject submitted content</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mediaResponse?.media?.filter(m => m.status === "pending").map((item) => (
                  <div key={item.id} className="flex items-start gap-4 p-4 border rounded-lg">
                    {item.coverUrl ? (
                      <img
                        src={item.coverUrl}
                        alt={item.title}
                        className="h-24 w-16 object-cover rounded"
                      />
                    ) : (
                      <div className="h-24 w-16 bg-muted rounded flex items-center justify-center">
                        {getTypeIcon(item.type)}
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold">{item.title}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline">{item.type}</Badge>
                            <span className="text-sm text-muted-foreground">
                              {item.releaseYear || "N/A"} - {item.quality}
                            </span>
                          </div>
                          {item.description && (
                            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                              {item.description}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateStatusMutation.mutate({ id: item.id, status: "approved" })}
                            data-testid={`button-approve-${item.id}`}
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateStatusMutation.mutate({ id: item.id, status: "rejected" })}
                            data-testid={`button-reject-${item.id}`}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {mediaResponse?.media?.filter(m => m.status === "pending").length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    No pending content to review
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showCreateDialog || !!editingMedia} onOpenChange={(open) => {
        if (!open) {
          setShowCreateDialog(false);
          setEditingMedia(null);
          form.reset();
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingMedia ? "Edit Media" : "Add New Media"}</DialogTitle>
            <DialogDescription>
              {editingMedia ? "Update the media details below" : "Fill in the details to add new content"}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Enter title" data-testid="input-title" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex flex-wrap items-center gap-1">
                        Slug
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-auto p-0 text-xs underline"
                          onClick={generateSlug}
                        >
                          Generate from title
                        </Button>
                      </FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="movie-slug" data-testid="input-slug" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="movie">Movie</SelectItem>
                          <SelectItem value="anime">Anime</SelectItem>
                          <SelectItem value="series">Series</SelectItem>
                          <SelectItem value="documentary">Documentary</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="quality"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quality</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-quality">
                            <SelectValue placeholder="Select quality" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="480p">480p</SelectItem>
                          <SelectItem value="720p">720p</SelectItem>
                          <SelectItem value="1080p">1080p</SelectItem>
                          <SelectItem value="4K">4K</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Enter description"
                        rows={3}
                        data-testid="input-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="releaseYear"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Release Year</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" placeholder="2024" data-testid="input-year" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="duration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration (min)</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" placeholder="120" data-testid="input-duration" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="imdbRating"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>IMDB Rating</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="8.5" data-testid="input-rating" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="language"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Language</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="English" data-testid="input-language" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="genres"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Genres (comma-separated)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Action, Thriller, Drama" data-testid="input-genres" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="coverUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cover Image URL</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="https://..." data-testid="input-cover-url" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bannerUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Banner Image URL</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="https://..." data-testid="input-banner-url" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="trailerUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Trailer URL</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="https://..." data-testid="input-trailer-url" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-status">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="approved">Approved</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isFeatured"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Featured</FormLabel>
                        <div className="text-xs text-muted-foreground">
                          Display on homepage carousel
                        </div>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-featured"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCreateDialog(false);
                    setEditingMedia(null);
                    form.reset();
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createMediaMutation.isPending || updateMediaMutation.isPending}
                  data-testid="button-save-media"
                >
                  {createMediaMutation.isPending || updateMediaMutation.isPending
                    ? "Saving..."
                    : editingMedia
                    ? "Update Media"
                    : "Create Media"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!showDeleteDialog} onOpenChange={(open) => !open && setShowDeleteDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Media</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{showDeleteDialog?.title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => showDeleteDialog && deleteMediaMutation.mutate(showDeleteDialog.id)}
              disabled={deleteMediaMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMediaMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
