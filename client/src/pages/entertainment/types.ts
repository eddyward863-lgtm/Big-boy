import type { Media, Episode, DownloadLink, MediaComment, MediaWatchHistory } from "@shared/schema";

export interface MediaWithDetails extends Media {
  uploader: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
  episodesCount?: number;
  isLiked?: boolean;
  isFavorited?: boolean;
}

export interface EpisodeWithLinks extends Episode {
  downloadLinks: DownloadLink[];
}

export interface MediaCommentWithAuthor extends MediaComment {
  author: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
    isVerified: boolean;
  };
  replies?: MediaCommentWithAuthor[];
}

export interface MediaFilters {
  type?: "movie" | "anime" | "series" | "documentary" | "all";
  genre?: string;
  year?: number;
  quality?: string;
  language?: string;
  search?: string;
  sort?: "latest" | "popular" | "rating" | "name";
}

export const GENRES = [
  "Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary",
  "Drama", "Family", "Fantasy", "History", "Horror", "Music", "Mystery",
  "Romance", "Science Fiction", "Thriller", "War", "Western", "Anime"
];

export const LANGUAGES = [
  "English", "Korean", "Japanese", "Chinese", "Hindi", "Spanish", 
  "French", "German", "Portuguese", "Yoruba", "Igbo", "Hausa"
];

export const QUALITIES = ["480p", "720p", "1080p", "4K"];
export const YEARS = Array.from({ length: 30 }, (_, i) => 2025 - i);
