import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { insertProductSchema, type InsertProduct, type Category, type Product } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { DEFAULT_FORM_VALUES } from "../utils";

export function useProductForm() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const isEditMode = !!id;

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: existingProduct, isLoading: isLoadingProduct } = useQuery<Product>({
    queryKey: ["/api/products", id],
    enabled: isEditMode,
  });

  const form = useForm<InsertProduct>({
    resolver: zodResolver(insertProductSchema),
    defaultValues: DEFAULT_FORM_VALUES,
  });

  useEffect(() => {
    if (existingProduct && isEditMode) {
      form.reset({
        title: existingProduct.title,
        description: existingProduct.description,
        price: String(existingProduct.price),
        originalPrice: existingProduct.originalPrice ? String(existingProduct.originalPrice) : "",
        isOnSale: existingProduct.isOnSale ?? false,
        categoryId: existingProduct.categoryId,
        condition: existingProduct.condition,
        location: existingProduct.location || "",
        images: existingProduct.images || [],
        isAvailable: existingProduct.isAvailable ?? true,
        isFeatured: existingProduct.isFeatured ?? false,
        isBoosted: existingProduct.isBoosted ?? false,
      });
    }
  }, [existingProduct, isEditMode, form]);

  const isOnSale = form.watch("isOnSale");

  const saveMutation = useMutation({
    mutationFn: async ({ data, imageFiles, existingImages }: { 
      data: InsertProduct; 
      imageFiles: File[]; 
      existingImages: string[];
    }) => {
      const formData = new FormData();
      
      const allImages = [...existingImages];
      formData.append("data", JSON.stringify({ ...data, images: allImages }));
      imageFiles.forEach((file) => {
        formData.append("images", file);
      });

      const url = isEditMode ? `/api/products/${id}` : "/api/products";
      const method = isEditMode ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: `Failed to ${isEditMode ? 'update' : 'create'} listing` }));
        throw new Error(errorData.message || `Error ${response.status}: Failed to ${isEditMode ? 'update' : 'create'} listing`);
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products/my-listings"] });
      if (isEditMode) {
        queryClient.invalidateQueries({ queryKey: ["/api/products", id] });
      }
      toast({
        title: "Success",
        description: isEditMode ? "Product updated successfully!" : "Product listed successfully!",
      });
      setLocation("/seller/dashboard");
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/auth/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || `Failed to ${isEditMode ? 'update' : 'create'} listing`,
        variant: "destructive",
      });
    },
  });

  const handleCancel = () => {
    setLocation("/seller/dashboard");
  };

  return {
    id,
    isEditMode,
    isLoadingProduct,
    existingProduct,
    categories,
    form,
    isOnSale,
    saveMutation,
    handleCancel,
  };
}
