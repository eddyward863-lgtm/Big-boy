import { useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Search, Filter, Home, Plus, Mail } from "lucide-react";
import type { Hostel } from "@shared/schema";
import { 
  HostelCard, 
  HostelCardSkeleton, 
  CreateHostelDialog, 
  HostelDetailDialog, 
  FiltersPanel,
  CompareDrawer
} from "./components";
import { useHostels, useMyHostels, filterHostels, useHostelFilters } from "./hooks";

const MAX_COMPARE_HOSTELS = 3;

export default function HostelsPage() {
  const { user, isEmailVerified } = useAuth();
  const { toast } = useToast();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedHostel, setSelectedHostel] = useState<Hostel | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [showMyListings, setShowMyListings] = useState(false);
  const [compareHostels, setCompareHostels] = useState<Hostel[]>([]);
  const [compareDrawerOpen, setCompareDrawerOpen] = useState(false);

  const { 
    filters, 
    searchQuery, 
    setSearchQuery, 
    handleFilterChange,
    toggleAmenity,
    resetFilters,
    activeFiltersCount 
  } = useHostelFilters();

  const { data: hostels, isLoading: hostelsLoading } = useHostels({
    searchQuery,
    filters,
  });

  const { data: myHostels, isLoading: myHostelsLoading } = useMyHostels(
    user?.id, 
    showMyListings
  );

  const handleViewHostel = (hostel: Hostel) => {
    setSelectedHostel(hostel);
    setDetailDialogOpen(true);
  };

  const handleCreateClick = () => {
    if (!isEmailVerified) {
      toast({
        title: "Email Verification Required",
        description: "Please verify your email before listing a hostel. Click the 'Verify Email' button above.",
        variant: "destructive",
      });
      return;
    }
    setCreateDialogOpen(true);
  };

  const displayedHostels = showMyListings ? myHostels : hostels;
  const isLoading = showMyListings ? myHostelsLoading : hostelsLoading;
  const filteredHostels = filterHostels(displayedHostels, filters);

  const handleViewSimilar = (hostel: Hostel) => {
    setSelectedHostel(hostel);
  };

  const handleToggleCompare = useCallback((hostel: Hostel) => {
    setCompareHostels((prev) => {
      const isSelected = prev.some((h) => h.id === hostel.id);
      if (isSelected) {
        return prev.filter((h) => h.id !== hostel.id);
      }
      if (prev.length >= MAX_COMPARE_HOSTELS) {
        toast({
          title: "Maximum reached",
          description: `You can only compare up to ${MAX_COMPARE_HOSTELS} hostels at a time.`,
          variant: "destructive",
        });
        return prev;
      }
      return [...prev, hostel];
    });
  }, [toast]);

  const handleRemoveFromCompare = useCallback((hostelId: string) => {
    setCompareHostels((prev) => prev.filter((h) => h.id !== hostelId));
  }, []);

  const handleClearCompare = useCallback(() => {
    setCompareHostels([]);
    setCompareDrawerOpen(false);
  }, []);

  const canCompare = compareHostels.length < MAX_COMPARE_HOSTELS;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Home className="h-6 w-6" />
              Hostel Finder
            </h1>
            <p className="text-sm text-muted-foreground">
              Find your perfect accommodation near EKSU
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={showMyListings ? "default" : "outline"}
              onClick={() => setShowMyListings(!showMyListings)}
              data-testid="button-toggle-my-listings"
            >
              {showMyListings ? "All Hostels" : "My Listings"}
            </Button>
            <Button onClick={handleCreateClick} data-testid="button-list-hostel">
              <Plus className="mr-2 h-4 w-4" />
              List Hostel
            </Button>
          </div>
        </div>

        {user && !isEmailVerified && (
          <Alert className="mb-4 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20">
            <Mail className="h-4 w-4 text-amber-600" />
            <AlertDescription className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-amber-700 dark:text-amber-300">
                Verify your email to list hostels and access all features.
              </span>
              <Link href="/verify-email">
                <Button size="sm" variant="outline" className="border-amber-600 text-amber-700 hover:bg-amber-100 dark:border-amber-500 dark:text-amber-300" data-testid="button-verify-email">
                  <Mail className="mr-2 h-4 w-4" />
                  Verify Email
                </Button>
              </Link>
            </AlertDescription>
          </Alert>
        )}

        <div className="flex gap-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="lg:hidden" data-testid="button-open-filters">
                <Filter className="mr-2 h-4 w-4" />
                Filters
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80">
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <FiltersPanel 
                filters={filters} 
                onFilterChange={handleFilterChange}
                onToggleAmenity={toggleAmenity}
                onReset={resetFilters}
              />
            </SheetContent>
          </Sheet>

          <aside className="hidden lg:block w-72 flex-shrink-0">
            <Card className="sticky top-4">
              <CardContent className="p-0">
                <div className="p-4 border-b flex items-center justify-between">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Filter className="h-4 w-4" />
                    Filters
                  </h3>
                  {activeFiltersCount > 0 && (
                    <span className="text-xs bg-primary text-primary-foreground rounded-full px-2 py-0.5">
                      {activeFiltersCount}
                    </span>
                  )}
                </div>
                <FiltersPanel 
                  filters={filters} 
                  onFilterChange={handleFilterChange}
                  onToggleAmenity={toggleAmenity}
                  onReset={resetFilters}
                />
              </CardContent>
            </Card>
          </aside>

          <div className="flex-1">
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by title or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <HostelCardSkeleton key={i} />
                ))}
              </div>
            ) : filteredHostels && filteredHostels.length > 0 ? (
              <>
                <p className="text-sm text-muted-foreground mb-4">
                  {filteredHostels.length} hostel{filteredHostels.length !== 1 ? 's' : ''} found
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <AnimatePresence mode="popLayout">
                    {filteredHostels.map(hostel => (
                      <HostelCard
                        key={hostel.id}
                        hostel={hostel}
                        onView={handleViewHostel}
                        isSelected={compareHostels.some((h) => h.id === hostel.id)}
                        onToggleCompare={handleToggleCompare}
                        canCompare={canCompare}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <Card className="p-8 text-center">
                <Home className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="font-semibold mb-2">
                  {showMyListings ? "No listings yet" : "No hostels found"}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {showMyListings 
                    ? "You haven't listed any hostels yet. Click the button above to list your first property."
                    : "Try adjusting your filters or search query."}
                </p>
                {showMyListings && (
                  <Button onClick={handleCreateClick} data-testid="button-create-first">
                    <Plus className="mr-2 h-4 w-4" />
                    List Your First Hostel
                  </Button>
                )}
              </Card>
            )}
          </div>
        </div>
      </div>

      <CreateHostelDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => {}}
      />

      <HostelDetailDialog
        hostel={selectedHostel}
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        onViewSimilar={handleViewSimilar}
      />

      <CompareDrawer
        selectedHostels={compareHostels}
        onRemove={handleRemoveFromCompare}
        onClear={handleClearCompare}
        open={compareDrawerOpen}
        onOpenChange={setCompareDrawerOpen}
      />
    </div>
  );
}
