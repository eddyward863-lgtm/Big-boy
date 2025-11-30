import type { EksuLocation } from "./types";

export const EKSU_LOCATIONS: EksuLocation[] = [
  { value: "school_gate", label: "School Gate" },
  { value: "town", label: "Town" },
  { value: "yemkem", label: "Yemkem" },
  { value: "iworoko", label: "Iworoko" },
  { value: "phase2", label: "Phase2" },
  { value: "osekita", label: "Osekita" },
];

export const MAX_IMAGES = 10;

export const DEFAULT_FORM_VALUES = {
  title: "",
  description: "",
  price: "0",
  originalPrice: "",
  isOnSale: false,
  categoryId: "",
  condition: "good" as const,
  location: "",
  images: [] as string[],
  isAvailable: true,
  isFeatured: false,
  isBoosted: false,
};

export function createImagePreview(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(reader.result as string);
    };
    reader.readAsDataURL(file);
  });
}

export function isExistingImage(preview: string, existingImages: string[]): boolean {
  return existingImages.includes(preview);
}

export function getFileIndexFromPreviewIndex(
  previewIndex: number,
  existingImagesCount: number
): number {
  return previewIndex - existingImagesCount;
}
