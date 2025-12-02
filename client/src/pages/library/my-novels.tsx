import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createNovelSchema, type CreateNovelInput } from "@shared/schemas/library";
import {
  Plus,
  BookOpen,
  Eye,
  Heart,
  Bookmark,
  Edit,
  Trash2,
  MoreVertical,
  FileText,
  BookMarked,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AuthorNovel {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  coverUrl?: string | null;
  genres: string[];
  status: "draft" | "ongoing" | "completed" | "hiatus";
  visibility: string;
  isAdult: boolean;
  language: string;
  price?: string | null;
  isFree?: boolean;
  currency?: string;
  wordCount: number;
  viewsCount: number;
  likesCount: number;
  bookmarksCount: number;
  chaptersCount: number;
  rating: string;
  ratingsCount: number;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
}

type CreateNovelFormData = CreateNovelInput;

const AVAILABLE_GENRES = [
  "Fantasy", "Romance", "Mystery", "Sci-Fi", "Horror", 
  "Thriller", "Adventure", "Action", "Comedy", "Drama", 
  "Slice of Life", "Historical"
];

export default function MyNovelsPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("updated");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingNovel, setEditingNovel] = useState<AuthorNovel | null>(null);
  const [deleteNovelId, setDeleteNovelId] = useState<string | null>(null);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [authLoading, isAuthenticated, navigate]);

  const { data: novels = [], isLoading, error } = useQuery<AuthorNovel[]>({
    queryKey: ["/api/library/my-novels", statusFilter, sortBy],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      params.set("sort", sortBy);
      const response = await fetch(`/api/library/my-novels?${params}`, {
        credentials: "include",
      });
      if (response.status === 401) {
        throw new Error("Please log in to view your novels");
      }
      if (!response.ok) throw new Error("Failed to fetch novels");
      return response.json();
    },
    enabled: isAuthenticated,
  });

  const createForm = useForm<CreateNovelFormData>({
    resolver: zodResolver(createNovelSchema),
    defaultValues: {
      title: "",
      slug: "",
      description: "",
      genres: [],
      status: "draft",
      visibility: "public",
      isAdult: false,
      language: "English",
      price: null,
      isFree: true,
      currency: "NGN",
    },
  });

  const editForm = useForm<CreateNovelFormData>({
    resolver: zodResolver(createNovelSchema),
    defaultValues: {
      title: "",
      slug: "",
      description: "",
      genres: [],
      status: "draft",
      visibility: "public",
      isAdult: false,
      language: "English",
      price: null,
      isFree: true,
      currency: "NGN",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: CreateNovelFormData) => {
      return apiRequest("POST", "/api/library/novels", { ...data, genres: selectedGenres });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/library/my-novels"] });
      setIsCreateDialogOpen(false);
      createForm.reset();
      setSelectedGenres([]);
      toast({
        title: "Novel created",
        description: "Your novel has been created successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create novel",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CreateNovelFormData> }) => {
      return apiRequest("PUT", `/api/library/novels/${id}`, { ...data, genres: selectedGenres });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/library/my-novels"] });
      setEditingNovel(null);
      editForm.reset();
      setSelectedGenres([]);
      toast({
        title: "Novel updated",
        description: "Your novel has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update novel",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/library/novels/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/library/my-novels"] });
      setDeleteNovelId(null);
      toast({
        title: "Novel deleted",
        description: "Your novel has been deleted successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete novel",
        variant: "destructive",
      });
    },
  });

  const handleCreateSubmit = (data: CreateNovelFormData) => {
    createMutation.mutate(data);
  };

  const handleEditSubmit = (data: CreateNovelFormData) => {
    if (editingNovel) {
      updateMutation.mutate({ id: editingNovel.id, data });
    }
  };

  const openEditDialog = (novel: AuthorNovel) => {
    setEditingNovel(novel);
    setSelectedGenres(novel.genres || []);
    editForm.reset({
      title: novel.title,
      slug: novel.slug,
      description: novel.description || "",
      genres: novel.genres || [],
      status: novel.status,
      visibility: novel.visibility as "public" | "private" | "followers_only",
      isAdult: novel.isAdult,
      language: novel.language,
      price: novel.price || null,
      isFree: novel.isFree !== false,
      currency: novel.currency || "NGN",
    });
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();
  };

  const toggleGenre = (genre: string) => {
    setSelectedGenres(prev => 
      prev.includes(genre) 
        ? prev.filter(g => g !== genre)
        : prev.length < 5 ? [...prev, genre] : prev
    );
  };

  const statusColors: Record<string, string> = {
    ongoing: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    completed: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    hiatus: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    draft: "bg-muted text-muted-foreground",
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K";
    return num.toString();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate("/library")} data-testid="button-back">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold" data-testid="text-page-title">My Novels</h1>
          <p className="text-muted-foreground">Manage your stories and chapters</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-novel">
              <Plus className="h-4 w-4 mr-2" />
              New Novel
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Novel</DialogTitle>
              <DialogDescription>
                Start a new story. You can edit the details and add chapters later.
              </DialogDescription>
            </DialogHeader>
            <Form {...createForm}>
              <form onSubmit={createForm.handleSubmit(handleCreateSubmit)} className="space-y-4">
                <FormField
                  control={createForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter novel title" 
                          {...field} 
                          onChange={(e) => {
                            field.onChange(e);
                            createForm.setValue("slug", generateSlug(e.target.value));
                          }}
                          data-testid="input-novel-title"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={createForm.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Slug</FormLabel>
                      <FormControl>
                        <Input placeholder="novel-url-slug" {...field} data-testid="input-novel-slug" />
                      </FormControl>
                      <FormDescription>URL-friendly identifier for your novel</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={createForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Enter a description for your novel..." 
                          className="min-h-[100px]"
                          {...field} 
                          data-testid="textarea-novel-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div>
                  <FormLabel>Genres (max 5)</FormLabel>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {AVAILABLE_GENRES.map(genre => (
                      <Badge
                        key={genre}
                        variant={selectedGenres.includes(genre) ? "default" : "outline"}
                        className="cursor-pointer"
                        onClick={() => toggleGenre(genre)}
                        data-testid={`badge-genre-${genre.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        {genre}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={createForm.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-novel-status">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="ongoing">Ongoing</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="hiatus">Hiatus</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={createForm.control}
                    name="visibility"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Visibility</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-novel-visibility">
                              <SelectValue placeholder="Select visibility" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="public">Public</SelectItem>
                            <SelectItem value="private">Private</SelectItem>
                            <SelectItem value="followers_only">Followers Only</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={createForm.control}
                  name="isAdult"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Mature Content</FormLabel>
                        <FormDescription>
                          Mark if your novel contains adult themes
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-novel-adult"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={createForm.control}
                  name="isFree"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Free Novel</FormLabel>
                        <FormDescription>
                          Toggle off to set a price for your novel
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-novel-free"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                {!createForm.watch("isFree") && (
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={createForm.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.01" 
                              min="0" 
                              placeholder="0.00" 
                              {...field}
                              value={field.value || ""}
                              data-testid="input-novel-price"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Currency</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value || "NGN"}>
                            <FormControl>
                              <SelectTrigger data-testid="select-novel-currency">
                                <SelectValue placeholder="Select currency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="NGN">NGN (Naira)</SelectItem>
                              <SelectItem value="USD">USD (Dollar)</SelectItem>
                              <SelectItem value="EUR">EUR (Euro)</SelectItem>
                              <SelectItem value="GBP">GBP (Pound)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-create">
                    {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Create Novel
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]" data-testid="select-filter-status">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="ongoing">Ongoing</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="hiatus">Hiatus</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-[180px]" data-testid="select-sort">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="updated">Recently Updated</SelectItem>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="oldest">Oldest First</SelectItem>
            <SelectItem value="title">Title A-Z</SelectItem>
            <SelectItem value="views">Most Views</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <div className="aspect-[2/3] bg-muted" />
              <CardContent className="p-4 space-y-2">
                <div className="h-4 bg-muted rounded" />
                <div className="h-3 bg-muted rounded w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : novels.length === 0 ? (
        <Card className="p-12 text-center">
          <BookMarked className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">No novels yet</h2>
          <p className="text-muted-foreground mb-4">
            Start your writing journey by creating your first novel!
          </p>
          <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-first-novel">
            <Plus className="h-4 w-4 mr-2" />
            Create Your First Novel
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {novels.map(novel => (
            <Card key={novel.id} className="overflow-visible" data-testid={`card-novel-${novel.id}`}>
              <div className="relative aspect-[2/3] w-full overflow-hidden rounded-t-xl">
                {novel.coverUrl ? (
                  <img
                    src={novel.coverUrl}
                    alt={novel.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center">
                    <BookOpen className="h-12 w-12 text-muted-foreground" />
                  </div>
                )}
                <Badge className={`absolute top-2 left-2 ${statusColors[novel.status]} text-xs`}>
                  {novel.status}
                </Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="absolute top-2 right-2 bg-background/80 backdrop-blur-sm"
                      data-testid={`button-menu-${novel.id}`}
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => openEditDialog(novel)} data-testid={`menu-edit-${novel.id}`}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate(`/library/novel/${novel.id}/chapters`)} data-testid={`menu-chapters-${novel.id}`}>
                      <FileText className="h-4 w-4 mr-2" />
                      Manage Chapters
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-destructive" 
                      onClick={() => setDeleteNovelId(novel.id)}
                      data-testid={`menu-delete-${novel.id}`}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Novel
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <CardContent className="p-4">
                <Link href={`/library/novel/${novel.id}`}>
                  <h3 className="font-semibold line-clamp-1 hover:underline cursor-pointer" data-testid={`text-novel-title-${novel.id}`}>
                    {novel.title}
                  </h3>
                </Link>
                <p className="text-sm text-muted-foreground mt-1">
                  {novel.chaptersCount} chapters | {formatNumber(novel.wordCount)} words
                </p>
                <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    {formatNumber(novel.viewsCount)}
                  </div>
                  <div className="flex items-center gap-1">
                    <Heart className="h-4 w-4" />
                    {formatNumber(novel.likesCount)}
                  </div>
                  <div className="flex items-center gap-1">
                    <Bookmark className="h-4 w-4" />
                    {formatNumber(novel.bookmarksCount)}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Updated {formatDate(novel.updatedAt)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!editingNovel} onOpenChange={() => setEditingNovel(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Novel</DialogTitle>
            <DialogDescription>
              Update your novel details.
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleEditSubmit)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter novel title" {...field} data-testid="input-edit-title" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug</FormLabel>
                    <FormControl>
                      <Input placeholder="novel-url-slug" {...field} data-testid="input-edit-slug" />
                    </FormControl>
                    <FormDescription>URL-friendly identifier for your novel</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Enter a description for your novel..." 
                        className="min-h-[100px]"
                        {...field} 
                        data-testid="textarea-edit-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div>
                <FormLabel>Genres (max 5)</FormLabel>
                <div className="flex flex-wrap gap-2 mt-2">
                  {AVAILABLE_GENRES.map(genre => (
                    <Badge
                      key={genre}
                      variant={selectedGenres.includes(genre) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => toggleGenre(genre)}
                      data-testid={`badge-edit-genre-${genre.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      {genre}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-edit-status">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="ongoing">Ongoing</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="hiatus">Hiatus</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="visibility"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Visibility</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-edit-visibility">
                            <SelectValue placeholder="Select visibility" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="public">Public</SelectItem>
                          <SelectItem value="private">Private</SelectItem>
                          <SelectItem value="followers_only">Followers Only</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={editForm.control}
                name="isAdult"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel>Mature Content</FormLabel>
                      <FormDescription>
                        Mark if your novel contains adult themes
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-edit-adult"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="isFree"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel>Free Novel</FormLabel>
                      <FormDescription>
                        Toggle off to set a price for your novel
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="switch-edit-free"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              {!editForm.watch("isFree") && (
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={editForm.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.01" 
                            min="0" 
                            placeholder="0.00" 
                            {...field}
                            value={field.value || ""}
                            data-testid="input-edit-price"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={editForm.control}
                    name="currency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Currency</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || "NGN"}>
                          <FormControl>
                            <SelectTrigger data-testid="select-edit-currency">
                              <SelectValue placeholder="Select currency" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="NGN">NGN (Naira)</SelectItem>
                            <SelectItem value="USD">USD (Dollar)</SelectItem>
                            <SelectItem value="EUR">EUR (Euro)</SelectItem>
                            <SelectItem value="GBP">GBP (Pound)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setEditingNovel(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updateMutation.isPending} data-testid="button-submit-edit">
                  {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Save Changes
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteNovelId} onOpenChange={() => setDeleteNovelId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Novel</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this novel? This action cannot be undone.
              All chapters and associated data will be permanently removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteNovelId(null)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => deleteNovelId && deleteMutation.mutate(deleteNovelId)}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete Novel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
