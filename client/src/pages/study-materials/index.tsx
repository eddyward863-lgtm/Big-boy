import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { AnimatePresence } from "framer-motion";
import { Search, Filter, Upload, Plus, FileText, X } from "lucide-react";
import {
  MaterialCard,
  MaterialCardSkeleton,
  UploadDialog,
  MaterialDetailDialog,
  FilterSidebar,
} from "./components";
import { useStudyMaterials } from "./hooks";
import { LEVELS, MATERIAL_TYPES } from "./constants";
import type { StudyMaterialWithUploader } from "./types";

export default function StudyMaterialsPage() {
  const { user } = useAuth();
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<StudyMaterialWithUploader | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const {
    materials,
    isLoading,
    searchQuery,
    setSearchQuery,
    filters,
    handleFilterChange,
    handleResetFilters,
    handlePurchase,
    handleDownload,
    hasActiveFilters,
  } = useStudyMaterials();

  const handleViewMaterial = (material: StudyMaterialWithUploader) => {
    setSelectedMaterial(material);
    setDetailDialogOpen(true);
  };

  const handlePurchaseWithClose = (material: StudyMaterialWithUploader) => {
    handlePurchase(material);
    setDetailDialogOpen(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <Card className="sticky top-20">
              <CardContent className="p-4">
                <FilterSidebar
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  onReset={handleResetFilters}
                />
              </CardContent>
            </Card>
          </aside>

          <main className="flex-1">
            <div className="flex flex-col gap-4 mb-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold">Study Materials</h1>
                  <p className="text-muted-foreground text-sm">Past questions, notes, and more from fellow students</p>
                </div>
                <Button onClick={() => setUploadDialogOpen(true)} data-testid="button-upload">
                  <Plus className="mr-2 h-4 w-4" />
                  <span className="hidden sm:inline">Upload Material</span>
                  <span className="sm:hidden">Upload</span>
                </Button>
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by title or course code..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                    data-testid="input-search"
                  />
                </div>
                <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="icon" className="lg:hidden" data-testid="button-mobile-filter">
                      <Filter className="h-4 w-4" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right">
                    <SheetHeader>
                      <SheetTitle>Filter Materials</SheetTitle>
                    </SheetHeader>
                    <div className="mt-6">
                      <FilterSidebar
                        filters={filters}
                        onFilterChange={(key, value) => {
                          handleFilterChange(key, value);
                        }}
                        onReset={() => {
                          handleResetFilters();
                          setMobileFilterOpen(false);
                        }}
                      />
                    </div>
                  </SheetContent>
                </Sheet>
              </div>

              {hasActiveFilters && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm text-muted-foreground">Active filters:</span>
                  {filters.level !== "all" && (
                    <Badge variant="secondary" className="gap-1">
                      {LEVELS.find(l => l.value === filters.level)?.label}
                      <X 
                        className="h-3 w-3 cursor-pointer" 
                        onClick={() => handleFilterChange("level", "all")} 
                      />
                    </Badge>
                  )}
                  {filters.faculty !== "all" && (
                    <Badge variant="secondary" className="gap-1">
                      {filters.faculty}
                      <X 
                        className="h-3 w-3 cursor-pointer" 
                        onClick={() => handleFilterChange("faculty", "all")} 
                      />
                    </Badge>
                  )}
                  {filters.materialType !== "all" && (
                    <Badge variant="secondary" className="gap-1">
                      {MATERIAL_TYPES.find(t => t.value === filters.materialType)?.label}
                      <X 
                        className="h-3 w-3 cursor-pointer" 
                        onClick={() => handleFilterChange("materialType", "all")} 
                      />
                    </Badge>
                  )}
                  {searchQuery && (
                    <Badge variant="secondary" className="gap-1">
                      Search: {searchQuery}
                      <X 
                        className="h-3 w-3 cursor-pointer" 
                        onClick={() => setSearchQuery("")} 
                      />
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => (
                  <MaterialCardSkeleton key={i} />
                ))}
              </div>
            ) : materials && materials.length > 0 ? (
              <AnimatePresence mode="popLayout">
                <div className="space-y-4">
                  {materials.map(material => (
                    <MaterialCard
                      key={material.id}
                      material={material}
                      onView={handleViewMaterial}
                      onPurchase={handlePurchase}
                      currentUserId={user?.id}
                    />
                  ))}
                </div>
              </AnimatePresence>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="font-semibold text-lg mb-2">No materials found</h3>
                  <p className="text-muted-foreground text-sm text-center mb-4">
                    {hasActiveFilters
                      ? "Try adjusting your filters or search query"
                      : "Be the first to upload study materials!"}
                  </p>
                  <Button onClick={() => setUploadDialogOpen(true)} data-testid="button-upload-empty">
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Material
                  </Button>
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </div>

      <UploadDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        onSuccess={() => {}}
      />

      <MaterialDetailDialog
        material={selectedMaterial}
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        onPurchase={handlePurchaseWithClose}
        onDownload={handleDownload}
        currentUserId={user?.id}
      />
    </div>
  );
}
