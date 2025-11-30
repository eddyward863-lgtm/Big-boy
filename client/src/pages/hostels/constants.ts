import { 
  Wifi, 
  Zap, 
  Droplets, 
  Shield, 
  Car, 
  Building2, 
  Bath 
} from "lucide-react";
import type { LocationOption, BedroomOption, AmenityOption } from "./types";

export const LOCATIONS: LocationOption[] = [
  { value: "all", label: "All Locations" },
  { value: "Campus Gate", label: "Campus Gate" },
  { value: "Oke-Oja", label: "Oke-Oja" },
  { value: "Temidire", label: "Temidire" },
  { value: "Iworoko Road", label: "Iworoko Road" },
  { value: "Basiri", label: "Basiri" },
  { value: "Ajilosun", label: "Ajilosun" },
  { value: "Adebayo", label: "Adebayo" },
  { value: "Fajuyi", label: "Fajuyi" },
  { value: "Stadium Road", label: "Stadium Road" },
  { value: "NTA Road", label: "NTA Road" },
  { value: "Ijigbo", label: "Ijigbo" },
  { value: "Oroke", label: "Oroke" },
];

export const BEDROOMS: BedroomOption[] = [
  { value: "all", label: "Any Rooms" },
  { value: "1", label: "1 Bedroom (Self-contain)" },
  { value: "2", label: "2 Bedrooms" },
  { value: "3", label: "3 Bedrooms" },
  { value: "4", label: "4+ Bedrooms" },
];

export const AMENITIES: AmenityOption[] = [
  { value: "wifi", label: "WiFi", icon: Wifi },
  { value: "electricity", label: "24/7 Electricity", icon: Zap },
  { value: "water", label: "Running Water", icon: Droplets },
  { value: "security", label: "Security", icon: Shield },
  { value: "parking", label: "Parking Space", icon: Car },
  { value: "tiles", label: "Tiled Floor", icon: Building2 },
  { value: "wardrobe", label: "Wardrobe", icon: Building2 },
  { value: "kitchen", label: "Kitchen", icon: Building2 },
  { value: "bathroom_ensuite", label: "Ensuite Bathroom", icon: Bath },
  { value: "borehole", label: "Borehole", icon: Droplets },
  { value: "generator", label: "Generator", icon: Zap },
  { value: "prepaid_meter", label: "Prepaid Meter", icon: Zap },
];

export const DEFAULT_FILTERS = {
  location: "all",
  bedrooms: "all",
  priceRange: [0, 500000] as number[],
};

export const MAX_PRICE = 500000;
export const PRICE_STEP = 10000;
export const MAX_IMAGES = 10;

export function getAmenityIcon(amenity: string) {
  const found = AMENITIES.find(a => a.value === amenity);
  return found?.icon || Building2;
}

export function getAmenityLabel(amenity: string): string {
  return AMENITIES.find(a => a.value === amenity)?.label || amenity;
}
