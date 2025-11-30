import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "../types";
import { MAX_IMAGES, isExistingImage, getFileIndexFromPreviewIndex, createImagePreview } from "../utils";

export function useImageUpload(existingProduct?: Product, isEditMode?: boolean) {
  const { toast } = useToast();
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);

  useEffect(() => {
    if (existingProduct && isEditMode) {
      if (existingProduct.images && existingProduct.images.length > 0) {
        setExistingImages(existingProduct.images);
        setImagePreviews(existingProduct.images);
      }
    }
  }, [existingProduct, isEditMode]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const totalCount = files.length + imageFiles.length + existingImages.length;
    
    if (totalCount > MAX_IMAGES) {
      toast({
        title: "Too many images",
        description: `Maximum ${MAX_IMAGES} images allowed`,
        variant: "destructive",
      });
      return;
    }

    setImageFiles(prev => [...prev, ...files]);
    
    const newPreviews = await Promise.all(files.map(createImagePreview));
    setImagePreviews(prev => [...prev, ...newPreviews]);
  };

  const removeImage = (index: number) => {
    const preview = imagePreviews[index];
    
    if (isExistingImage(preview, existingImages)) {
      setExistingImages(prev => prev.filter(img => img !== preview));
    } else {
      const fileIndex = getFileIndexFromPreviewIndex(index, existingImages.length);
      if (fileIndex >= 0) {
        setImageFiles(prev => prev.filter((_, i) => i !== fileIndex));
      }
    }
    
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const getTotalImageCount = () => existingImages.length + imageFiles.length;

  const validateImages = (): boolean => {
    const totalImages = getTotalImageCount();
    if (totalImages === 0) {
      toast({
        title: "Images required",
        description: "Please upload at least one image",
        variant: "destructive",
      });
      return false;
    }
    return true;
  };

  return {
    imageFiles,
    imagePreviews,
    existingImages,
    handleImageUpload,
    removeImage,
    getTotalImageCount,
    validateImages,
  };
}
