import { 
  Wifi, 
  Zap, 
  Droplets, 
  Shield, 
  Car, 
  Building2, 
  Bath,
  Waves,
  Lock,
  Camera,
  UtensilsCrossed,
  Sofa,
  ShowerHead,
  Users,
  Home,
  type LucideIcon
} from "lucide-react";
import type { LocationOption, BedroomOption, AmenityOption, AmenityCategory, RoomTypeOption } from "./types";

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

export const ROOM_TYPES: RoomTypeOption[] = [
  { value: "all", label: "All Room Types" },
  { value: "self_contain", label: "Self-contain" },
  { value: "1_in_a_room", label: "1-in-a-room" },
  { value: "2_in_a_room", label: "2-in-a-room" },
  { value: "3_in_a_room", label: "3-in-a-room" },
];

export const DISTANCE_OPTIONS = [
  { value: 0.5, label: "0.5km" },
  { value: 1, label: "1km" },
  { value: 2, label: "2km" },
  { value: 5, label: "5km" },
  { value: 10, label: "10km+" },
];

export const AMENITIES: AmenityOption[] = [
  { value: "constant_water", label: "Constant Water", icon: Droplets, category: "water" },
  { value: "borehole", label: "Borehole", icon: Waves, category: "water" },
  { value: "well", label: "Well Water", icon: Droplets, category: "water" },
  { value: "electricity_24hr", label: "24hr Electricity", icon: Zap, category: "electricity" },
  { value: "prepaid_meter", label: "Prepaid Meter", icon: Zap, category: "electricity" },
  { value: "generator", label: "Generator Backup", icon: Zap, category: "electricity" },
  { value: "wifi", label: "WiFi/Internet", icon: Wifi, category: "internet" },
  { value: "gated", label: "Gated Compound", icon: Lock, category: "security" },
  { value: "security_guard", label: "Security Guard", icon: Shield, category: "security" },
  { value: "cctv", label: "CCTV Cameras", icon: Camera, category: "security" },
  { value: "parking", label: "Parking Space", icon: Car, category: "parking" },
  { value: "kitchen_private", label: "Private Kitchen", icon: UtensilsCrossed, category: "kitchen" },
  { value: "kitchen_shared", label: "Shared Kitchen", icon: Users, category: "kitchen" },
  { value: "bathroom_ensuite", label: "Ensuite Bathroom", icon: Bath, category: "bathroom" },
  { value: "bathroom_shared", label: "Shared Bathroom", icon: ShowerHead, category: "bathroom" },
  { value: "furnished", label: "Furnished", icon: Sofa, category: "furnishing" },
  { value: "unfurnished", label: "Unfurnished", icon: Home, category: "furnishing" },
  { value: "tiles", label: "Tiled Floor", icon: Building2, category: "other" },
  { value: "wardrobe", label: "Wardrobe", icon: Building2, category: "other" },
];

export const AMENITY_CATEGORIES: AmenityCategory[] = [
  { id: "water", label: "Water Supply", amenities: ["constant_water", "borehole", "well"] },
  { id: "electricity", label: "Electricity", amenities: ["electricity_24hr", "prepaid_meter", "generator"] },
  { id: "internet", label: "Internet", amenities: ["wifi"] },
  { id: "security", label: "Security", amenities: ["gated", "security_guard", "cctv"] },
  { id: "parking", label: "Parking", amenities: ["parking"] },
  { id: "kitchen", label: "Kitchen", amenities: ["kitchen_private", "kitchen_shared"] },
  { id: "bathroom", label: "Bathroom", amenities: ["bathroom_ensuite", "bathroom_shared"] },
  { id: "furnishing", label: "Furnishing", amenities: ["furnished", "unfurnished"] },
];

export const DEFAULT_FILTERS = {
  location: "all",
  bedrooms: "all",
  roomType: "all",
  priceRange: [0, 500000] as number[],
  maxDistance: 10,
  selectedAmenities: [] as string[],
  verifiedOnly: false,
};

export const MAX_PRICE = 500000;
export const PRICE_STEP = 10000;
export const MAX_IMAGES = 10;

export function getAmenityIcon(amenity: string): LucideIcon {
  const found = AMENITIES.find(a => a.value === amenity);
  return found?.icon || Building2;
}

export function getAmenityLabel(amenity: string): string {
  return AMENITIES.find(a => a.value === amenity)?.label || amenity;
}

export function getAmenityByCategory(category: string): AmenityOption[] {
  return AMENITIES.filter(a => a.category === category);
}

export function formatResponseTime(minutes: number | null | undefined): string {
  if (!minutes) return "Unknown";
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 1440) return `${Math.round(minutes / 60)} hr`;
  return `${Math.round(minutes / 1440)} days`;
}
