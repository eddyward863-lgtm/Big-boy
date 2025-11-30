import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { DEFAULT_FILTERS } from "../constants";
import type { StudyMaterialWithUploader, MaterialFilters } from "../types";

export function useStudyMaterials() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<MaterialFilters>(DEFAULT_FILTERS);

  const buildQueryParams = useCallback(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    if (filters.level !== "all") params.set("level", filters.level);
    if (filters.faculty !== "all") params.set("faculty", filters.faculty);
    if (filters.materialType !== "all") params.set("materialType", filters.materialType);
    return params.toString();
  }, [searchQuery, filters]);

  const { data: materials, isLoading } = useQuery<StudyMaterialWithUploader[]>({
    queryKey: ["/api/study-materials", buildQueryParams()],
  });

  const purchaseMutation = useMutation({
    mutationFn: async (materialId: string) => {
      const res = await apiRequest("POST", `/api/study-materials/${materialId}/purchase`);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Material purchased successfully!" });
      queryClient.invalidateQueries({ queryKey: ["/api/study-materials"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
    },
    onError: (error: Error) => {
      toast({ title: "Purchase Failed", description: error.message, variant: "destructive" });
    },
  });

  const downloadMutation = useMutation({
    mutationFn: async (materialId: string) => {
      const res = await apiRequest("GET", `/api/study-materials/${materialId}/download`);
      return res.json();
    },
    onSuccess: (data) => {
      if (data.downloadUrl) {
        window.open(data.downloadUrl, "_blank");
        toast({ title: "Success", description: "Download started!" });
      }
    },
    onError: (error: Error) => {
      toast({ title: "Download Failed", description: error.message, variant: "destructive" });
    },
  });

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setSearchQuery("");
  }, []);

  const handlePurchase = useCallback((material: StudyMaterialWithUploader) => {
    purchaseMutation.mutate(material.id);
  }, [purchaseMutation]);

  const handleDownload = useCallback((material: StudyMaterialWithUploader) => {
    downloadMutation.mutate(material.id);
  }, [downloadMutation]);

  const hasActiveFilters = filters.level !== "all" || filters.faculty !== "all" || filters.materialType !== "all" || !!searchQuery;

  return {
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
    isPurchasing: purchaseMutation.isPending,
    isDownloading: downloadMutation.isPending,
  };
}
