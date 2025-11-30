import type { InsertProduct, Category, Product } from "@shared/schema";

export type { InsertProduct, Category, Product };

export interface ProductFormData extends InsertProduct {}

export interface EksuLocation {
  value: string;
  label: string;
}

export interface ImageUploadState {
  files: File[];
  previews: string[];
  existingImages: string[];
}

export interface ProductFormProps {
  isEditMode: boolean;
  existingProduct?: Product;
  categories?: Category[];
  onSubmit: (data: InsertProduct) => void;
  isPending: boolean;
  onCancel: () => void;
}

export interface ImageUploadProps {
  previews: string[];
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (index: number) => void;
  maxImages?: number;
  currentCount: number;
}

export interface PricingSectionProps {
  control: any;
  isOnSale: boolean;
}

export interface FormFieldsSectionProps {
  control: any;
  categories?: Category[];
}
