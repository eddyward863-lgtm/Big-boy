export interface Novel {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  coverUrl?: string | null;
  genres: string[];
  status: "draft" | "ongoing" | "completed" | "hiatus";
  visibility?: string;
  isAdult?: boolean;
  language?: string;
  price?: string | null;
  isFree?: boolean;
  currency?: string;
  wordCount: number;
  viewsCount: number;
  likesCount: number;
  commentsCount?: number;
  bookmarksCount: number;
  chaptersCount: number;
  rating: string;
  ratingsCount: number;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
  authorId: string;
  authorName: string;
  authorAvatar?: string | null;
  isBookmarked?: boolean;
  isLiked?: boolean;
  userRating?: NovelRating | null;
  readingProgress?: ReadingProgress | null;
}

export interface Chapter {
  id: string;
  novelId?: string;
  chapterNumber: number;
  title: string;
  content?: string | null;
  wordCount: number;
  status?: string;
  isLocked: boolean;
  unlockPrice: number;
  viewsCount: number;
  publishedAt?: string | null;
  isUnlocked?: boolean;
  novelTitle?: string;
  novelSlug?: string;
  chaptersCount?: number;
  prevChapter?: ChapterNav | null;
  nextChapter?: ChapterNav | null;
}

export interface ChapterNav {
  id: string;
  chapterNumber: number;
  title: string;
}

export interface ReadingProgress {
  id: string;
  novelId: string;
  currentChapterId?: string | null;
  progress: string;
  lastReadAt: string;
  startedAt: string;
  isCompleted: boolean;
  completedAt?: string | null;
  novelTitle?: string;
  novelSlug?: string;
  novelCover?: string | null;
  chaptersCount?: number;
  authorName?: string;
}

export interface NovelRating {
  id: string;
  rating: number;
  review?: string | null;
  createdAt: string;
  updatedAt?: string;
  userName?: string;
  userAvatar?: string | null;
}

export interface NovelBookmark {
  id: string;
  title: string;
  slug: string;
  coverUrl?: string | null;
  genres: string[];
  status: string;
  chaptersCount: number;
  rating: string;
  ratingsCount: number;
  authorName: string;
  bookmarkedAt: string;
}

export interface Genre {
  id: string;
  name: string;
  icon: string;
}

export interface LibraryFilters {
  genre: string;
  status: string;
  sort: string;
  search: string;
}

export interface ReaderSettings {
  fontSize: number;
  lineHeight: number;
  theme: "light" | "dark" | "sepia";
  fontFamily: string;
}
