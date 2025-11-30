import type { Hostel, User } from "@shared/schema";

export type HostelWithAgent = Hostel & { agent: User };

export interface HostelFilters {
  location: string;
  bedrooms: string;
  priceRange: number[];
}

export interface LocationOption {
  value: string;
  label: string;
}

export interface BedroomOption {
  value: string;
  label: string;
}

export interface AmenityOption {
  value: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}
