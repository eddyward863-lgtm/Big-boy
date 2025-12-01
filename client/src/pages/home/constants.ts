import { Building2, BookOpen, Smartphone, Gamepad2, MessageCircle, Compass } from "lucide-react";
import type { LocationOption, SortOption, RatingOption } from "./types";

export const EKSU_LOCATIONS: LocationOption[] = [
  { value: "all", label: "All Locations" },
  { value: "school_gate", label: "School Gate" },
  { value: "osekita", label: "Osekita" },
  { value: "yemkem", label: "Yemkem" },
  { value: "satellite", label: "Satellite" },
  { value: "phase2", label: "Phase 2" },
  { value: "iworoko", label: "Iworoko" },
  { value: "town", label: "Town (Ado-Ekiti)" },
  { value: "engineering", label: "Faculty of Engineering" },
  { value: "science", label: "Faculty of Science" },
  { value: "arts", label: "Faculty of Arts" },
  { value: "management", label: "Faculty of Management Sciences" },
];

export const BROKE_STUDENT_MAX_PRICE = 10000;
export const DEFAULT_MAX_PRICE = 100000;
export const SEARCH_DEBOUNCE_MS = 300;
export const MIN_SEARCH_CHARS = 2;
export const MAX_SEARCH_HISTORY = 5;

export const STORAGE_KEYS = {
  SEARCH_HISTORY: "marketplace_search_history",
  FILTER_PREFERENCES: "marketplace_filter_preferences",
};

export const SORT_OPTIONS: SortOption[] = [
  { value: "newest", label: "Newest First" },
  { value: "nearest", label: "Nearest First" },
  { value: "price_low", label: "Price: Low to High" },
  { value: "price_high", label: "Price: High to Low" },
  { value: "most_popular", label: "Most Popular" },
  { value: "best_rated", label: "Best Rated" },
];

export const DISTANCE_OPTIONS = [
  { value: "all", label: "Any Distance" },
  { value: "1", label: "Within 1km" },
  { value: "5", label: "Within 5km" },
  { value: "10", label: "Within 10km" },
];

export const RATING_OPTIONS: RatingOption[] = [
  { value: 0, label: "All Ratings" },
  { value: 4, label: "4+ Stars" },
  { value: 3, label: "3+ Stars" },
  { value: 2, label: "2+ Stars" },
];

export const TRENDING_SEARCHES = [
  "iPhone",
  "Laptop",
  "Textbooks",
  "Room Decor",
  "Shoes",
  "Chargers",
  "Headphones",
  "Mattress",
];

export const QUICK_SERVICES = [
  { 
    icon: Building2, 
    label: "Hostel Finder", 
    href: "/hostels", 
    color: "text-blue-500", 
    bgColor: "bg-blue-500/10" 
  },
  { 
    icon: BookOpen, 
    label: "Study Materials", 
    href: "/study-materials", 
    color: "text-green-500", 
    bgColor: "bg-green-500/10" 
  },
  { 
    icon: Smartphone, 
    label: "VTU Data", 
    href: "/vtu", 
    color: "text-purple-500", 
    bgColor: "bg-purple-500/10" 
  },
  { 
    icon: Gamepad2, 
    label: "Games", 
    href: "/games", 
    color: "text-orange-500", 
    bgColor: "bg-orange-500/10" 
  },
  { 
    icon: MessageCircle, 
    label: "Secret Messages", 
    href: "/secret-messages", 
    color: "text-pink-500", 
    bgColor: "bg-pink-500/10" 
  },
  { 
    icon: Compass, 
    label: "Explore All", 
    href: "/explore", 
    color: "text-cyan-500", 
    bgColor: "bg-cyan-500/10" 
  },
];

export const CONDITIONS = [
  { value: "all", label: "Any Condition" },
  { value: "new", label: "New" },
  { value: "like_new", label: "Like New" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
];
