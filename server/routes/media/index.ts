import type { Express, Request, Response, NextFunction } from "express";
import { db } from "../../db";
import { 
  media, 
  episodes, 
  downloadLinks,
  mediaFavorites,
  mediaLikes,
  mediaComments,
  mediaWatchHistory,
  users,
  createMediaSchema,
} from "@shared/schema";
import { eq, desc, asc, and, ilike, or, sql, inArray } from "drizzle-orm";
import { z } from "zod";

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated?.() || !req.user) {
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
}

export function registerMediaRoutes(app: Express) {
  // Get all media with filters
  app.get("/api/media", async (req, res) => {
    try {
      const { type, genre, year, quality, language, search, sort = "latest" } = req.query;
      
      let query = db.select({
        id: media.id,
        uploaderId: media.uploaderId,
        title: media.title,
        slug: media.slug,
        description: media.description,
        type: media.type,
        coverUrl: media.coverUrl,
        bannerUrl: media.bannerUrl,
        trailerUrl: media.trailerUrl,
        genres: media.genres,
        language: media.language,
        subtitleLanguages: media.subtitleLanguages,
        releaseYear: media.releaseYear,
        duration: media.duration,
        rating: media.rating,
        imdbRating: media.imdbRating,
        status: media.status,
        quality: media.quality,
        viewsCount: media.viewsCount,
        downloadsCount: media.downloadsCount,
        likesCount: media.likesCount,
        commentsCount: media.commentsCount,
        isFeatured: media.isFeatured,
        createdAt: media.createdAt,
        updatedAt: media.updatedAt,
        uploader: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(media)
      .leftJoin(users, eq(media.uploaderId, users.id))
      .where(eq(media.status, "approved"));

      const conditions: any[] = [eq(media.status, "approved")];

      if (type && type !== "all") {
        conditions.push(eq(media.type, type as "movie" | "anime" | "series" | "documentary"));
      }

      if (genre) {
        conditions.push(sql`${genre} = ANY(${media.genres})`);
      }

      if (year) {
        conditions.push(eq(media.releaseYear, parseInt(year as string)));
      }

      if (quality) {
        conditions.push(eq(media.quality, quality as "480p" | "720p" | "1080p" | "4K"));
      }

      if (language) {
        conditions.push(eq(media.language, language as string));
      }

      if (search) {
        const searchLower = `%${(search as string).toLowerCase()}%`;
        conditions.push(
          or(
            ilike(media.title, searchLower),
            ilike(media.description, searchLower)
          )
        );
      }

      const results = await db.select({
        id: media.id,
        uploaderId: media.uploaderId,
        title: media.title,
        slug: media.slug,
        description: media.description,
        type: media.type,
        coverUrl: media.coverUrl,
        bannerUrl: media.bannerUrl,
        trailerUrl: media.trailerUrl,
        genres: media.genres,
        language: media.language,
        subtitleLanguages: media.subtitleLanguages,
        releaseYear: media.releaseYear,
        duration: media.duration,
        rating: media.rating,
        imdbRating: media.imdbRating,
        status: media.status,
        quality: media.quality,
        viewsCount: media.viewsCount,
        downloadsCount: media.downloadsCount,
        likesCount: media.likesCount,
        commentsCount: media.commentsCount,
        isFeatured: media.isFeatured,
        createdAt: media.createdAt,
        updatedAt: media.updatedAt,
        uploader: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(media)
      .leftJoin(users, eq(media.uploaderId, users.id))
      .where(and(...conditions))
      .orderBy(
        sort === "popular" ? desc(media.viewsCount) :
        sort === "rating" ? desc(media.rating) :
        sort === "name" ? asc(media.title) :
        desc(media.createdAt)
      )
      .limit(50);

      res.json(results);
    } catch (error) {
      console.error("Failed to fetch media:", error);
      res.status(500).json({ error: "Failed to fetch media" });
    }
  });

  // Get featured media
  app.get("/api/media/featured", async (req, res) => {
    try {
      const results = await db.select({
        id: media.id,
        uploaderId: media.uploaderId,
        title: media.title,
        slug: media.slug,
        description: media.description,
        type: media.type,
        coverUrl: media.coverUrl,
        bannerUrl: media.bannerUrl,
        trailerUrl: media.trailerUrl,
        genres: media.genres,
        language: media.language,
        releaseYear: media.releaseYear,
        duration: media.duration,
        rating: media.rating,
        quality: media.quality,
        viewsCount: media.viewsCount,
        likesCount: media.likesCount,
        isFeatured: media.isFeatured,
        createdAt: media.createdAt,
        uploader: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(media)
      .leftJoin(users, eq(media.uploaderId, users.id))
      .where(and(eq(media.status, "approved"), eq(media.isFeatured, true)))
      .orderBy(desc(media.createdAt))
      .limit(10);

      res.json(results);
    } catch (error) {
      console.error("Failed to fetch featured media:", error);
      res.status(500).json({ error: "Failed to fetch featured media" });
    }
  });

  // Get media by slug
  app.get("/api/media/:slug", async (req, res) => {
    try {
      const { slug } = req.params;
      const userId = (req.user as any)?.id;

      const result = await db.select({
        id: media.id,
        uploaderId: media.uploaderId,
        title: media.title,
        slug: media.slug,
        description: media.description,
        type: media.type,
        coverUrl: media.coverUrl,
        bannerUrl: media.bannerUrl,
        trailerUrl: media.trailerUrl,
        genres: media.genres,
        language: media.language,
        subtitleLanguages: media.subtitleLanguages,
        releaseYear: media.releaseYear,
        duration: media.duration,
        rating: media.rating,
        imdbRating: media.imdbRating,
        status: media.status,
        quality: media.quality,
        viewsCount: media.viewsCount,
        downloadsCount: media.downloadsCount,
        likesCount: media.likesCount,
        commentsCount: media.commentsCount,
        isFeatured: media.isFeatured,
        createdAt: media.createdAt,
        updatedAt: media.updatedAt,
        uploader: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(media)
      .leftJoin(users, eq(media.uploaderId, users.id))
      .where(eq(media.slug, slug))
      .limit(1);

      if (!result.length) {
        return res.status(404).json({ error: "Media not found" });
      }

      const mediaItem = result[0];

      // Check if user liked/favorited
      let isLiked = false;
      let isFavorited = false;

      if (userId) {
        const [likeResult] = await db.select()
          .from(mediaLikes)
          .where(and(eq(mediaLikes.mediaId, mediaItem.id), eq(mediaLikes.userId, userId)))
          .limit(1);
        isLiked = !!likeResult;

        const [favResult] = await db.select()
          .from(mediaFavorites)
          .where(and(eq(mediaFavorites.mediaId, mediaItem.id), eq(mediaFavorites.userId, userId)))
          .limit(1);
        isFavorited = !!favResult;
      }

      res.json({ ...mediaItem, isLiked, isFavorited });
    } catch (error) {
      console.error("Failed to fetch media:", error);
      res.status(500).json({ error: "Failed to fetch media" });
    }
  });

  // Get episodes for a media
  app.get("/api/media/:mediaId/episodes", async (req, res) => {
    try {
      const { mediaId } = req.params;

      const results = await db.select()
        .from(episodes)
        .where(eq(episodes.mediaId, mediaId))
        .orderBy(asc(episodes.seasonNumber), asc(episodes.episodeNumber));

      // Get download links for each episode
      const episodeIds = results.map(ep => ep.id);
      const links = episodeIds.length ? await db.select()
        .from(downloadLinks)
        .where(and(
          inArray(downloadLinks.episodeId, episodeIds),
          eq(downloadLinks.isActive, true)
        )) : [];

      const episodesWithLinks = results.map(ep => ({
        ...ep,
        downloadLinks: links.filter(l => l.episodeId === ep.id),
      }));

      res.json(episodesWithLinks);
    } catch (error) {
      console.error("Failed to fetch episodes:", error);
      res.status(500).json({ error: "Failed to fetch episodes" });
    }
  });

  // Get comments for a media
  app.get("/api/media/:mediaId/comments", async (req, res) => {
    try {
      const { mediaId } = req.params;

      const results = await db.select({
        id: mediaComments.id,
        mediaId: mediaComments.mediaId,
        userId: mediaComments.userId,
        content: mediaComments.content,
        parentId: mediaComments.parentId,
        likesCount: mediaComments.likesCount,
        createdAt: mediaComments.createdAt,
        author: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          isVerified: users.isVerified,
        },
      })
      .from(mediaComments)
      .leftJoin(users, eq(mediaComments.userId, users.id))
      .where(eq(mediaComments.mediaId, mediaId))
      .orderBy(desc(mediaComments.createdAt));

      res.json(results);
    } catch (error) {
      console.error("Failed to fetch comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  // Toggle like on media
  app.post("/api/media/:mediaId/like", requireAuth, async (req, res) => {
    try {
      const { mediaId } = req.params;
      const userId = (req.user as any).id;

      const existing = await db.select()
        .from(mediaLikes)
        .where(and(eq(mediaLikes.mediaId, mediaId), eq(mediaLikes.userId, userId)))
        .limit(1);

      if (existing.length) {
        await db.delete(mediaLikes)
          .where(and(eq(mediaLikes.mediaId, mediaId), eq(mediaLikes.userId, userId)));
        await db.update(media)
          .set({ likesCount: sql`GREATEST(0, ${media.likesCount} - 1)` })
          .where(eq(media.id, mediaId));
        return res.json({ liked: false });
      }

      await db.insert(mediaLikes).values({ mediaId, userId });
      await db.update(media)
        .set({ likesCount: sql`COALESCE(${media.likesCount}, 0) + 1` })
        .where(eq(media.id, mediaId));

      res.json({ liked: true });
    } catch (error) {
      console.error("Failed to toggle like:", error);
      res.status(500).json({ error: "Failed to toggle like" });
    }
  });

  // Toggle favorite on media
  app.post("/api/media/:mediaId/favorite", requireAuth, async (req, res) => {
    try {
      const { mediaId } = req.params;
      const userId = (req.user as any).id;

      const existing = await db.select()
        .from(mediaFavorites)
        .where(and(eq(mediaFavorites.mediaId, mediaId), eq(mediaFavorites.userId, userId)))
        .limit(1);

      if (existing.length) {
        await db.delete(mediaFavorites)
          .where(and(eq(mediaFavorites.mediaId, mediaId), eq(mediaFavorites.userId, userId)));
        return res.json({ favorited: false });
      }

      await db.insert(mediaFavorites).values({ mediaId, userId });
      res.json({ favorited: true });
    } catch (error) {
      console.error("Failed to toggle favorite:", error);
      res.status(500).json({ error: "Failed to toggle favorite" });
    }
  });

  // Post comment on media
  app.post("/api/media/:mediaId/comments", requireAuth, async (req, res) => {
    try {
      const { mediaId } = req.params;
      const userId = (req.user as any).id;
      const { content, parentId } = req.body;

      if (!content?.trim()) {
        return res.status(400).json({ error: "Comment content is required" });
      }

      const [comment] = await db.insert(mediaComments)
        .values({ mediaId, userId, content: content.trim(), parentId: parentId || null })
        .returning();

      await db.update(media)
        .set({ commentsCount: sql`COALESCE(${media.commentsCount}, 0) + 1` })
        .where(eq(media.id, mediaId));

      res.json(comment);
    } catch (error) {
      console.error("Failed to post comment:", error);
      res.status(500).json({ error: "Failed to post comment" });
    }
  });

  // Record view
  app.post("/api/media/:mediaId/view", async (req, res) => {
    try {
      const { mediaId } = req.params;
      
      await db.update(media)
        .set({ viewsCount: sql`COALESCE(${media.viewsCount}, 0) + 1` })
        .where(eq(media.id, mediaId));

      res.json({ success: true });
    } catch (error) {
      console.error("Failed to record view:", error);
      res.status(500).json({ error: "Failed to record view" });
    }
  });

  // Update watch progress
  app.post("/api/media/:mediaId/progress", requireAuth, async (req, res) => {
    try {
      const { mediaId } = req.params;
      const userId = (req.user as any).id;
      const { episodeId, progress } = req.body;

      await db.insert(mediaWatchHistory)
        .values({
          userId,
          mediaId,
          episodeId: episodeId || null,
          progress: progress?.toString() || "0",
        })
        .onConflictDoUpdate({
          target: [mediaWatchHistory.userId, mediaWatchHistory.mediaId],
          set: {
            episodeId: episodeId || null,
            progress: progress?.toString() || "0",
            watchedAt: new Date(),
          },
        });

      res.json({ success: true });
    } catch (error) {
      console.error("Failed to update progress:", error);
      res.status(500).json({ error: "Failed to update progress" });
    }
  });

  // Get watch history
  app.get("/api/media/history", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;

      const results = await db.select({
        id: media.id,
        title: media.title,
        slug: media.slug,
        type: media.type,
        coverUrl: media.coverUrl,
        rating: media.rating,
        releaseYear: media.releaseYear,
        lastWatchedAt: mediaWatchHistory.watchedAt,
        progress: mediaWatchHistory.progress,
      })
      .from(mediaWatchHistory)
      .innerJoin(media, eq(mediaWatchHistory.mediaId, media.id))
      .where(eq(mediaWatchHistory.userId, userId))
      .orderBy(desc(mediaWatchHistory.watchedAt))
      .limit(20);

      res.json(results);
    } catch (error) {
      console.error("Failed to fetch watch history:", error);
      res.status(500).json({ error: "Failed to fetch watch history" });
    }
  });

  // Get user favorites
  app.get("/api/media/favorites", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;

      const results = await db.select({
        id: media.id,
        title: media.title,
        slug: media.slug,
        description: media.description,
        type: media.type,
        coverUrl: media.coverUrl,
        bannerUrl: media.bannerUrl,
        genres: media.genres,
        releaseYear: media.releaseYear,
        rating: media.rating,
        quality: media.quality,
        viewsCount: media.viewsCount,
        likesCount: media.likesCount,
        isFavorited: sql<boolean>`true`,
      })
      .from(mediaFavorites)
      .innerJoin(media, eq(mediaFavorites.mediaId, media.id))
      .where(eq(mediaFavorites.userId, userId))
      .orderBy(desc(mediaFavorites.createdAt));

      res.json(results);
    } catch (error) {
      console.error("Failed to fetch favorites:", error);
      res.status(500).json({ error: "Failed to fetch favorites" });
    }
  });
}
