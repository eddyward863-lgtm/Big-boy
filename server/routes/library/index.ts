import { Express, Request, Response, NextFunction } from "express";
import { db } from "../../db";
import { eq, and, desc, asc, ilike, sql, inArray, or } from "drizzle-orm";
import { isAuthenticated } from "../../auth";
import {
  novels,
  chapters,
  readingProgress,
  novelBookmarks,
  novelLikes,
  novelRatings,
  chapterUnlocks,
} from "@shared/schemas/library";
import { users } from "@shared/schemas/auth/users.schema";
import { createNovelRatingSchema, updateNovelRatingSchema, createNovelSchema } from "@shared/schemas/library";
import type { SafeUser } from "@shared/schema";
import { upload } from "../common";
import { uploadToObjectStorage } from "../../object-storage";

interface AuthRequest extends Request {
  user?: SafeUser;
}

function optionalAuth(req: AuthRequest, res: Response, next: NextFunction) {
  if (req.isAuthenticated()) {
    return next();
  }
  req.user = undefined;
  next();
}

export function registerLibraryRoutes(app: Express) {
  app.get("/api/library/novels", optionalAuth, async (req: Request, res: Response) => {
    try {
      const {
        genre,
        status,
        sort = "popular",
        search,
        limit = "20",
        offset = "0",
      } = req.query;

      const limitNum = Math.min(parseInt(limit as string) || 20, 50);
      const offsetNum = parseInt(offset as string) || 0;

      const conditions: any[] = [eq(novels.visibility, "public")];

      if (genre && genre !== "all") {
        conditions.push(sql`${genre} = ANY(${novels.genres})`);
      }

      if (status && status !== "all") {
        conditions.push(eq(novels.status, status as "ongoing" | "completed" | "hiatus"));
      }

      if (search) {
        conditions.push(
          or(
            ilike(novels.title, `%${search}%`),
            ilike(novels.description, `%${search}%`)
          )
        );
      }

      let orderBy;
      switch (sort) {
        case "newest":
          orderBy = desc(novels.createdAt);
          break;
        case "updated":
          orderBy = desc(novels.updatedAt);
          break;
        case "rating":
          orderBy = desc(novels.rating);
          break;
        case "popular":
        default:
          orderBy = desc(novels.viewsCount);
          break;
      }

      const results = await db
        .select()
        .from(novels)
        .where(and(...conditions))
        .orderBy(orderBy)
        .limit(limitNum)
        .offset(offsetNum);

      const totalResult = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(novels)
        .where(and(...conditions));

      res.json({
        novels: results,
        total: Number(totalResult[0]?.count || 0),
        hasMore: offsetNum + limitNum < Number(totalResult[0]?.count || 0),
      });
    } catch (error) {
      console.error("Error fetching novels:", error);
      res.status(500).json({ message: "Failed to fetch novels" });
    }
  });

  app.get("/api/library/novels/featured", async (req: Request, res: Response) => {
    try {
      const featured = await db
        .select({
          id: novels.id,
          title: novels.title,
          slug: novels.slug,
          description: novels.description,
          coverUrl: novels.coverUrl,
          genres: novels.genres,
          status: novels.status,
          viewsCount: novels.viewsCount,
          rating: novels.rating,
          ratingsCount: novels.ratingsCount,
          authorName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
        })
        .from(novels)
        .leftJoin(users, eq(novels.authorId, users.id))
        .where(eq(novels.visibility, "public"))
        .orderBy(desc(novels.viewsCount))
        .limit(5);

      res.json(featured);
    } catch (error) {
      console.error("Error fetching featured novels:", error);
      res.status(500).json({ message: "Failed to fetch featured novels" });
    }
  });

  app.get("/api/library/novels/trending", async (req: Request, res: Response) => {
    try {
      const trending = await db
        .select({
          id: novels.id,
          title: novels.title,
          slug: novels.slug,
          coverUrl: novels.coverUrl,
          genres: novels.genres,
          status: novels.status,
          viewsCount: novels.viewsCount,
          likesCount: novels.likesCount,
          chaptersCount: novels.chaptersCount,
          rating: novels.rating,
          ratingsCount: novels.ratingsCount,
          authorName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
        })
        .from(novels)
        .leftJoin(users, eq(novels.authorId, users.id))
        .where(eq(novels.visibility, "public"))
        .orderBy(desc(novels.likesCount))
        .limit(10);

      res.json(trending);
    } catch (error) {
      console.error("Error fetching trending novels:", error);
      res.status(500).json({ message: "Failed to fetch trending novels" });
    }
  });

  app.get("/api/library/novels/recently-updated", async (req: Request, res: Response) => {
    try {
      const recent = await db
        .select({
          id: novels.id,
          title: novels.title,
          slug: novels.slug,
          coverUrl: novels.coverUrl,
          genres: novels.genres,
          status: novels.status,
          chaptersCount: novels.chaptersCount,
          rating: novels.rating,
          ratingsCount: novels.ratingsCount,
          updatedAt: novels.updatedAt,
          authorName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
        })
        .from(novels)
        .leftJoin(users, eq(novels.authorId, users.id))
        .where(eq(novels.visibility, "public"))
        .orderBy(desc(novels.updatedAt))
        .limit(10);

      res.json(recent);
    } catch (error) {
      console.error("Error fetching recently updated novels:", error);
      res.status(500).json({ message: "Failed to fetch recently updated novels" });
    }
  });

  app.get("/api/library/continue-reading", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;

      const progress = await db
        .select({
          id: readingProgress.id,
          novelId: readingProgress.novelId,
          currentChapterId: readingProgress.currentChapterId,
          progress: readingProgress.progress,
          lastReadAt: readingProgress.lastReadAt,
          novelTitle: novels.title,
          novelSlug: novels.slug,
          novelCover: novels.coverUrl,
          chaptersCount: novels.chaptersCount,
          authorName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
        })
        .from(readingProgress)
        .innerJoin(novels, eq(readingProgress.novelId, novels.id))
        .leftJoin(users, eq(novels.authorId, users.id))
        .where(and(eq(readingProgress.userId, userId), eq(readingProgress.isCompleted, false)))
        .orderBy(desc(readingProgress.lastReadAt))
        .limit(6);

      res.json(progress);
    } catch (error) {
      console.error("Error fetching continue reading:", error);
      res.status(500).json({ message: "Failed to fetch continue reading" });
    }
  });

  app.get("/api/library/novels/:id", optionalAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      const novel = await db
        .select({
          id: novels.id,
          title: novels.title,
          slug: novels.slug,
          description: novels.description,
          coverUrl: novels.coverUrl,
          genres: novels.genres,
          status: novels.status,
          visibility: novels.visibility,
          isAdult: novels.isAdult,
          language: novels.language,
          wordCount: novels.wordCount,
          viewsCount: novels.viewsCount,
          likesCount: novels.likesCount,
          commentsCount: novels.commentsCount,
          bookmarksCount: novels.bookmarksCount,
          chaptersCount: novels.chaptersCount,
          rating: novels.rating,
          ratingsCount: novels.ratingsCount,
          createdAt: novels.createdAt,
          updatedAt: novels.updatedAt,
          publishedAt: novels.publishedAt,
          authorId: novels.authorId,
          authorName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
          authorAvatar: users.profileImageUrl,
        })
        .from(novels)
        .leftJoin(users, eq(novels.authorId, users.id))
        .where(eq(novels.id, id))
        .limit(1);

      if (!novel.length) {
        return res.status(404).json({ message: "Novel not found" });
      }

      let isBookmarked = false;
      let isLiked = false;
      let userRating = null;
      let readingProgressData = null;

      if (userId) {
        const [bookmark, like, rating, progress] = await Promise.all([
          db.select().from(novelBookmarks).where(and(eq(novelBookmarks.userId, userId), eq(novelBookmarks.novelId, id))).limit(1),
          db.select().from(novelLikes).where(and(eq(novelLikes.userId, userId), eq(novelLikes.novelId, id))).limit(1),
          db.select().from(novelRatings).where(and(eq(novelRatings.userId, userId), eq(novelRatings.novelId, id))).limit(1),
          db.select().from(readingProgress).where(and(eq(readingProgress.userId, userId), eq(readingProgress.novelId, id))).limit(1),
        ]);

        isBookmarked = bookmark.length > 0;
        isLiked = like.length > 0;
        userRating = rating[0] || null;
        readingProgressData = progress[0] || null;
      }

      await db.update(novels).set({ viewsCount: sql`${novels.viewsCount} + 1` }).where(eq(novels.id, id));

      res.json({
        ...novel[0],
        isBookmarked,
        isLiked,
        userRating,
        readingProgress: readingProgressData,
      });
    } catch (error) {
      console.error("Error fetching novel:", error);
      res.status(500).json({ message: "Failed to fetch novel" });
    }
  });

  app.get("/api/library/novels/:id/chapters", optionalAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      const novelChapters = await db
        .select({
          id: chapters.id,
          chapterNumber: chapters.chapterNumber,
          title: chapters.title,
          wordCount: chapters.wordCount,
          status: chapters.status,
          isLocked: chapters.isLocked,
          unlockPrice: chapters.unlockPrice,
          viewsCount: chapters.viewsCount,
          publishedAt: chapters.publishedAt,
        })
        .from(chapters)
        .where(and(eq(chapters.novelId, id), eq(chapters.status, "published")))
        .orderBy(asc(chapters.chapterNumber));

      let unlockedChapterIds: string[] = [];
      if (userId) {
        const unlocks = await db
          .select({ chapterId: chapterUnlocks.chapterId })
          .from(chapterUnlocks)
          .where(
            and(
              eq(chapterUnlocks.userId, userId),
              inArray(chapterUnlocks.chapterId, novelChapters.map(c => c.id))
            )
          );
        unlockedChapterIds = unlocks.map(u => u.chapterId);
      }

      const chaptersWithUnlockStatus = novelChapters.map(chapter => ({
        ...chapter,
        isUnlocked: !chapter.isLocked || unlockedChapterIds.includes(chapter.id),
      }));

      res.json(chaptersWithUnlockStatus);
    } catch (error) {
      console.error("Error fetching chapters:", error);
      res.status(500).json({ message: "Failed to fetch chapters" });
    }
  });

  app.get("/api/library/chapters/:id", optionalAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      const chapter = await db
        .select({
          id: chapters.id,
          novelId: chapters.novelId,
          chapterNumber: chapters.chapterNumber,
          title: chapters.title,
          content: chapters.content,
          wordCount: chapters.wordCount,
          isLocked: chapters.isLocked,
          unlockPrice: chapters.unlockPrice,
          viewsCount: chapters.viewsCount,
          publishedAt: chapters.publishedAt,
          novelTitle: novels.title,
          novelSlug: novels.slug,
          chaptersCount: novels.chaptersCount,
        })
        .from(chapters)
        .innerJoin(novels, eq(chapters.novelId, novels.id))
        .where(and(eq(chapters.id, id), eq(chapters.status, "published")))
        .limit(1);

      if (!chapter.length) {
        return res.status(404).json({ message: "Chapter not found" });
      }

      const chapterData = chapter[0];

      if (chapterData.isLocked && userId) {
        const unlock = await db
          .select()
          .from(chapterUnlocks)
          .where(and(eq(chapterUnlocks.userId, userId), eq(chapterUnlocks.chapterId, id)))
          .limit(1);

        if (!unlock.length) {
          return res.json({
            ...chapterData,
            content: null,
            isUnlocked: false,
          });
        }
      } else if (chapterData.isLocked && !userId) {
        return res.json({
          ...chapterData,
          content: null,
          isUnlocked: false,
        });
      }

      const [prevChapter, nextChapter] = await Promise.all([
        db
          .select({ id: chapters.id, chapterNumber: chapters.chapterNumber, title: chapters.title })
          .from(chapters)
          .where(
            and(
              eq(chapters.novelId, chapterData.novelId),
              eq(chapters.status, "published"),
              sql`${chapters.chapterNumber} < ${chapterData.chapterNumber}`
            )
          )
          .orderBy(desc(chapters.chapterNumber))
          .limit(1),
        db
          .select({ id: chapters.id, chapterNumber: chapters.chapterNumber, title: chapters.title })
          .from(chapters)
          .where(
            and(
              eq(chapters.novelId, chapterData.novelId),
              eq(chapters.status, "published"),
              sql`${chapters.chapterNumber} > ${chapterData.chapterNumber}`
            )
          )
          .orderBy(asc(chapters.chapterNumber))
          .limit(1),
      ]);

      await db.update(chapters).set({ viewsCount: sql`${chapters.viewsCount} + 1` }).where(eq(chapters.id, id));

      if (userId) {
        const existingProgress = await db
          .select()
          .from(readingProgress)
          .where(and(eq(readingProgress.userId, userId), eq(readingProgress.novelId, chapterData.novelId)))
          .limit(1);

        const progressPercent = ((chapterData.chapterNumber / (chapterData.chaptersCount || 1)) * 100).toFixed(2);

        if (existingProgress.length) {
          await db
            .update(readingProgress)
            .set({
              currentChapterId: id,
              progress: progressPercent,
              lastReadAt: new Date(),
              isCompleted: chapterData.chapterNumber >= (chapterData.chaptersCount || 0),
              completedAt: chapterData.chapterNumber >= (chapterData.chaptersCount || 0) ? new Date() : null,
            })
            .where(eq(readingProgress.id, existingProgress[0].id));
        } else {
          await db.insert(readingProgress).values({
            userId,
            novelId: chapterData.novelId,
            currentChapterId: id,
            progress: progressPercent,
          });
        }
      }

      res.json({
        ...chapterData,
        isUnlocked: true,
        prevChapter: prevChapter[0] || null,
        nextChapter: nextChapter[0] || null,
      });
    } catch (error) {
      console.error("Error fetching chapter:", error);
      res.status(500).json({ message: "Failed to fetch chapter" });
    }
  });

  app.post("/api/library/novels/:id/bookmark", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const existing = await db
        .select()
        .from(novelBookmarks)
        .where(and(eq(novelBookmarks.userId, userId), eq(novelBookmarks.novelId, id)))
        .limit(1);

      if (existing.length) {
        await db.delete(novelBookmarks).where(eq(novelBookmarks.id, existing[0].id));
        await db.update(novels).set({ bookmarksCount: sql`${novels.bookmarksCount} - 1` }).where(eq(novels.id, id));
        res.json({ bookmarked: false });
      } else {
        await db.insert(novelBookmarks).values({ userId, novelId: id });
        await db.update(novels).set({ bookmarksCount: sql`${novels.bookmarksCount} + 1` }).where(eq(novels.id, id));
        res.json({ bookmarked: true });
      }
    } catch (error) {
      console.error("Error toggling bookmark:", error);
      res.status(500).json({ message: "Failed to toggle bookmark" });
    }
  });

  app.post("/api/library/novels/:id/like", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const existing = await db
        .select()
        .from(novelLikes)
        .where(and(eq(novelLikes.userId, userId), eq(novelLikes.novelId, id)))
        .limit(1);

      if (existing.length) {
        await db.delete(novelLikes).where(eq(novelLikes.id, existing[0].id));
        await db.update(novels).set({ likesCount: sql`${novels.likesCount} - 1` }).where(eq(novels.id, id));
        res.json({ liked: false });
      } else {
        await db.insert(novelLikes).values({ userId, novelId: id });
        await db.update(novels).set({ likesCount: sql`${novels.likesCount} + 1` }).where(eq(novels.id, id));
        res.json({ liked: true });
      }
    } catch (error) {
      console.error("Error toggling like:", error);
      res.status(500).json({ message: "Failed to toggle like" });
    }
  });

  app.post("/api/library/novels/:id/rating", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;
      const { rating, review } = createNovelRatingSchema.omit({ novelId: true }).parse(req.body);

      const existing = await db
        .select()
        .from(novelRatings)
        .where(and(eq(novelRatings.userId, userId), eq(novelRatings.novelId, id)))
        .limit(1);

      if (existing.length) {
        await db
          .update(novelRatings)
          .set({ rating, review, updatedAt: new Date() })
          .where(eq(novelRatings.id, existing[0].id));
      } else {
        await db.insert(novelRatings).values({ userId, novelId: id, rating, review });
        await db.update(novels).set({ ratingsCount: sql`${novels.ratingsCount} + 1` }).where(eq(novels.id, id));
      }

      const avgRating = await db
        .select({ avg: sql<number>`AVG(${novelRatings.rating})` })
        .from(novelRatings)
        .where(eq(novelRatings.novelId, id));

      await db.update(novels).set({ rating: (avgRating[0]?.avg || 0).toFixed(2) }).where(eq(novels.id, id));

      res.json({ success: true, rating, review });
    } catch (error) {
      console.error("Error adding rating:", error);
      res.status(500).json({ message: "Failed to add rating" });
    }
  });

  app.get("/api/library/novels/:id/ratings", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { limit = "10", offset = "0" } = req.query;

      const ratings = await db
        .select({
          id: novelRatings.id,
          rating: novelRatings.rating,
          review: novelRatings.review,
          createdAt: novelRatings.createdAt,
          userName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
          userAvatar: users.profileImageUrl,
        })
        .from(novelRatings)
        .leftJoin(users, eq(novelRatings.userId, users.id))
        .where(eq(novelRatings.novelId, id))
        .orderBy(desc(novelRatings.createdAt))
        .limit(parseInt(limit as string))
        .offset(parseInt(offset as string));

      res.json(ratings);
    } catch (error) {
      console.error("Error fetching ratings:", error);
      res.status(500).json({ message: "Failed to fetch ratings" });
    }
  });

  app.get("/api/library/novels/:id/similar", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const novel = await db.select({ genres: novels.genres }).from(novels).where(eq(novels.id, id)).limit(1);

      if (!novel.length || !novel[0].genres?.length) {
        return res.json([]);
      }

      const similar = await db
        .select({
          id: novels.id,
          title: novels.title,
          slug: novels.slug,
          coverUrl: novels.coverUrl,
          genres: novels.genres,
          rating: novels.rating,
          ratingsCount: novels.ratingsCount,
          authorName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
        })
        .from(novels)
        .leftJoin(users, eq(novels.authorId, users.id))
        .where(
          and(
            eq(novels.visibility, "public"),
            sql`${novels.genres} && ${sql.raw(`ARRAY['${novel[0].genres.join("','")}']::text[]`)}`,
            sql`${novels.id} != ${id}`
          )
        )
        .orderBy(desc(novels.rating))
        .limit(6);

      res.json(similar);
    } catch (error) {
      console.error("Error fetching similar novels:", error);
      res.status(500).json({ message: "Failed to fetch similar novels" });
    }
  });

  app.get("/api/library/my-bookmarks", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;

      const bookmarks = await db
        .select({
          id: novels.id,
          title: novels.title,
          slug: novels.slug,
          coverUrl: novels.coverUrl,
          genres: novels.genres,
          status: novels.status,
          chaptersCount: novels.chaptersCount,
          rating: novels.rating,
          ratingsCount: novels.ratingsCount,
          authorName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
          bookmarkedAt: novelBookmarks.createdAt,
        })
        .from(novelBookmarks)
        .innerJoin(novels, eq(novelBookmarks.novelId, novels.id))
        .leftJoin(users, eq(novels.authorId, users.id))
        .where(eq(novelBookmarks.userId, userId))
        .orderBy(desc(novelBookmarks.createdAt));

      res.json(bookmarks);
    } catch (error) {
      console.error("Error fetching bookmarks:", error);
      res.status(500).json({ message: "Failed to fetch bookmarks" });
    }
  });

  app.get("/api/library/genres", async (req: Request, res: Response) => {
    try {
      const genres = [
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
      ];
      res.json(genres);
    } catch (error) {
      console.error("Error fetching genres:", error);
      res.status(500).json({ message: "Failed to fetch genres" });
    }
  });

  app.get("/api/library/my-novels", isAuthenticated, async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const { status, sort = "updated" } = req.query;

      const conditions: any[] = [eq(novels.authorId, userId)];
      
      if (status && status !== "all") {
        conditions.push(eq(novels.status, status as "draft" | "ongoing" | "completed" | "hiatus"));
      }

      let orderBy;
      switch (sort) {
        case "newest":
          orderBy = desc(novels.createdAt);
          break;
        case "oldest":
          orderBy = asc(novels.createdAt);
          break;
        case "title":
          orderBy = asc(novels.title);
          break;
        case "views":
          orderBy = desc(novels.viewsCount);
          break;
        case "updated":
        default:
          orderBy = desc(novels.updatedAt);
          break;
      }

      const authorNovels = await db
        .select({
          id: novels.id,
          title: novels.title,
          slug: novels.slug,
          description: novels.description,
          coverUrl: novels.coverUrl,
          genres: novels.genres,
          status: novels.status,
          visibility: novels.visibility,
          isAdult: novels.isAdult,
          language: novels.language,
          wordCount: novels.wordCount,
          viewsCount: novels.viewsCount,
          likesCount: novels.likesCount,
          bookmarksCount: novels.bookmarksCount,
          chaptersCount: novels.chaptersCount,
          rating: novels.rating,
          ratingsCount: novels.ratingsCount,
          createdAt: novels.createdAt,
          updatedAt: novels.updatedAt,
          publishedAt: novels.publishedAt,
        })
        .from(novels)
        .where(and(...conditions))
        .orderBy(orderBy);

      res.json(authorNovels);
    } catch (error) {
      console.error("Error fetching author novels:", error);
      res.status(500).json({ message: "Failed to fetch your novels" });
    }
  });

  app.post("/api/library/novels", isAuthenticated, upload.single("cover"), async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      
      let coverUrl: string | undefined;
      
      if (req.file) {
        coverUrl = await uploadToObjectStorage(req.file, "novel-covers/");
        if (!coverUrl) {
          return res.status(400).json({ message: "Failed to upload cover image. Please try again." });
        }
      }
      
      const bodyData = {
        ...req.body,
        coverUrl: coverUrl || req.body.coverUrl,
        genres: req.body.genres ? (typeof req.body.genres === 'string' ? JSON.parse(req.body.genres) : req.body.genres) : [],
        isAdult: req.body.isAdult === 'true' || req.body.isAdult === true,
        isFree: req.body.isFree === 'true' || req.body.isFree === true,
      };
      
      const data = createNovelSchema.parse(bodyData);

      const existingSlug = await db
        .select({ id: novels.id })
        .from(novels)
        .where(eq(novels.slug, data.slug))
        .limit(1);

      if (existingSlug.length > 0) {
        return res.status(400).json({ message: "A novel with this slug already exists. Please choose a different slug." });
      }

      const [newNovel] = await db.insert(novels).values({
        ...data,
        authorId: userId,
      }).returning();

      res.status(201).json(newNovel);
    } catch (error: any) {
      console.error("Error creating novel:", error);
      if (error.name === "ZodError") {
        const coverError = error.errors?.find((e: any) => e.path?.includes('coverUrl'));
        if (coverError) {
          return res.status(400).json({ message: "Cover image is required. Please upload a cover for your novel." });
        }
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create novel" });
    }
  });

  app.put("/api/library/novels/:id", isAuthenticated, upload.single("cover"), async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const { id } = req.params;
      
      let coverUrl: string | undefined;
      
      if (req.file) {
        coverUrl = await uploadToObjectStorage(req.file, "novel-covers/");
        if (!coverUrl) {
          return res.status(400).json({ message: "Failed to upload cover image. Please try again." });
        }
      }
      
      const bodyData = {
        ...req.body,
        ...(coverUrl && { coverUrl }),
        genres: req.body.genres ? (typeof req.body.genres === 'string' ? JSON.parse(req.body.genres) : req.body.genres) : undefined,
        isAdult: req.body.isAdult !== undefined ? (req.body.isAdult === 'true' || req.body.isAdult === true) : undefined,
        isFree: req.body.isFree !== undefined ? (req.body.isFree === 'true' || req.body.isFree === true) : undefined,
      };
      
      const data = createNovelSchema.partial().parse(bodyData);

      const existingNovel = await db
        .select()
        .from(novels)
        .where(and(eq(novels.id, id), eq(novels.authorId, userId)))
        .limit(1);

      if (!existingNovel.length) {
        return res.status(404).json({ message: "Novel not found or you don't have permission to edit it" });
      }

      if (data.slug && data.slug !== existingNovel[0].slug) {
        const slugExists = await db
          .select({ id: novels.id })
          .from(novels)
          .where(and(eq(novels.slug, data.slug), sql`${novels.id} != ${id}`))
          .limit(1);

        if (slugExists.length > 0) {
          return res.status(400).json({ message: "A novel with this slug already exists" });
        }
      }

      const [updatedNovel] = await db
        .update(novels)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(novels.id, id))
        .returning();

      res.json(updatedNovel);
    } catch (error: any) {
      console.error("Error updating novel:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update novel" });
    }
  });

  app.delete("/api/library/novels/:id", isAuthenticated, async (req: AuthRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const { id } = req.params;

      const existingNovel = await db
        .select()
        .from(novels)
        .where(and(eq(novels.id, id), eq(novels.authorId, userId)))
        .limit(1);

      if (!existingNovel.length) {
        return res.status(404).json({ message: "Novel not found or you don't have permission to delete it" });
      }

      await db.delete(novels).where(eq(novels.id, id));

      res.json({ message: "Novel deleted successfully" });
    } catch (error) {
      console.error("Error deleting novel:", error);
      res.status(500).json({ message: "Failed to delete novel" });
    }
  });
}
