import type { Hostel, User, HostelReview } from "@shared/schema";
import type { LucideIcon } from "lucide-react";

export type HostelWithAgent = Hostel & { agent: User };

export type HostelWithReviews = Hostel & { 
  reviews?: (HostelReview & { reviewer?: User })[];
};

export interface HostelFilters {
  location: string;
  bedrooms: string;
  roomType: string;
  priceRange: number[];
  maxDistance: number;
  selectedAmenities: string[];
  verifiedOnly: boolean;
}

export interface LocationOption {
  value: string;
  label: string;
}

export interface BedroomOption {
  value: string;
  label: string;
}

export interface RoomTypeOption {
  value: string;
  label: string;
}

export interface AmenityOption {
  value: string;
  label: string;
  icon: LucideIcon;
  category?: string;
}

export interface AmenityCategory {
  id: string;
  label: string;
  amenities: string[];
}
