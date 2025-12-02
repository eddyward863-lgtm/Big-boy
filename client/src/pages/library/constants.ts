export const GENRES = [
  { id: "all", name: "All Genres", icon: "grid" },
  { id: "fantasy", name: "Fantasy", icon: "sparkles" },
  { id: "romance", name: "Romance", icon: "heart" },
  { id: "mystery", name: "Mystery", icon: "search" },
  { id: "sci-fi", name: "Sci-Fi", icon: "rocket" },
  { id: "horror", name: "Horror", icon: "ghost" },
  { id: "thriller", name: "Thriller", icon: "zap" },
  { id: "adventure", name: "Adventure", icon: "compass" },
  { id: "action", name: "Action", icon: "swords" },
  { id: "comedy", name: "Comedy", icon: "laugh" },
  { id: "drama", name: "Drama", icon: "theater" },
  { id: "slice-of-life", name: "Slice of Life", icon: "coffee" },
  { id: "historical", name: "Historical", icon: "scroll" },
  { id: "isekai", name: "Isekai", icon: "portal" },
  { id: "cultivation", name: "Cultivation", icon: "mountain" },
  { id: "litrpg", name: "LitRPG", icon: "gamepad" },
  { id: "xianxia", name: "Xianxia", icon: "sword" },
  { id: "urban-fantasy", name: "Urban Fantasy", icon: "building" },
  { id: "psychological", name: "Psychological", icon: "brain" },
  { id: "sports", name: "Sports", icon: "trophy" },
  { id: "school-life", name: "School Life", icon: "school" },
  { id: "supernatural", name: "Supernatural", icon: "ghost" },
  { id: "harem", name: "Harem", icon: "users" },
  { id: "martial-arts", name: "Martial Arts", icon: "fist" },
  { id: "mature", name: "Mature", icon: "flag" },
  { id: "tragedy", name: "Tragedy", icon: "sad" },
  { id: "wuxia", name: "Wuxia", icon: "sword" },
] as const;

export const STATUSES = [
  { id: "all", name: "All Status" },
  { id: "ongoing", name: "Ongoing" },
  { id: "completed", name: "Completed" },
  { id: "hiatus", name: "On Hiatus" },
] as const;

export const SORT_OPTIONS = [
  { id: "popular", name: "Most Popular" },
  { id: "newest", name: "Newest First" },
  { id: "updated", name: "Recently Updated" },
  { id: "rating", name: "Highest Rated" },
] as const;

export const DEFAULT_FILTERS = {
  genre: "all",
  status: "all",
  sort: "popular",
  search: "",
};

export const DEFAULT_READER_SETTINGS = {
  fontSize: 18,
  lineHeight: 1.8,
  theme: "light" as const,
  fontFamily: "Georgia, serif",
};

export const FONT_OPTIONS = [
  { id: "Georgia, serif", name: "Georgia" },
  { id: "Merriweather, serif", name: "Merriweather" },
  { id: "system-ui, sans-serif", name: "System UI" },
  { id: "Inter, sans-serif", name: "Inter" },
  { id: "'Courier New', monospace", name: "Courier" },
] as const;

export const THEME_OPTIONS = [
  { id: "light", name: "Light", bg: "#ffffff", text: "#1a1a1a" },
  { id: "dark", name: "Dark", bg: "#1a1a1a", text: "#e5e5e5" },
  { id: "sepia", name: "Sepia", bg: "#f4ecd8", text: "#5c4b37" },
] as const;
