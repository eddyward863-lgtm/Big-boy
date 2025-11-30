import { db } from "../../db";
import {
  games,
  gameMatches,
  gameScores,
  triviaQuestions,
  typingTexts,
  priceGuessProducts,
  users,
  type Game,
  type InsertGameMatch,
  type GameMatch,
  type GameScore,
  type TriviaQuestion,
  type TypingText,
  type PriceGuessProduct,
  type User,
} from "../../../shared/schema";
import { eq, and, or, desc, sql } from "drizzle-orm";

type TransactionClient = typeof db;

export class GamesStorage {
  async createGame(game: { gameType: string; player1Id: string; stakeAmount: string; mode?: string }, tx?: TransactionClient): Promise<Game> {
    const conn = tx ?? db;
    const [created] = await conn.insert(games).values({
      gameType: game.gameType as any,
      player1Id: game.player1Id,
      stakeAmount: game.stakeAmount,
      status: "waiting",
      gameData: game.mode ? { mode: game.mode } : null,
    }).returning();
    return created;
  }

  async getGame(id: string): Promise<(Game & { player1: User; player2: User | null }) | undefined> {
    const result = await db
      .select()
      .from(games)
      .leftJoin(users, eq(games.player1Id, users.id))
      .where(eq(games.id, id));

    if (result.length === 0 || !result[0].games || !result[0].users) return undefined;

    const game = result[0].games;
    const player1 = result[0].users;

    let player2: User | null = null;
    if (game.player2Id) {
      const [p2] = await db.select().from(users).where(eq(users.id, game.player2Id));
      player2 = p2 || null;
    }

    return {
      ...game,
      player1,
      player2,
    };
  }

  async getAvailableGames(gameType?: string): Promise<(Game & { player1: User })[]> {
    let query = db
      .select()
      .from(games)
      .leftJoin(users, eq(games.player1Id, users.id))
      .where(eq(games.status, "waiting"))
      .orderBy(desc(games.createdAt));

    const results = await query;

    let filtered = results
      .filter(r => r.games && r.users)
      .map(r => ({
        ...r.games!,
        player1: r.users!,
      }));

    if (gameType) {
      filtered = filtered.filter(g => g.gameType === gameType);
    }

    return filtered;
  }

  async getUserGames(userId: string): Promise<Game[]> {
    return await db
      .select()
      .from(games)
      .where(or(eq(games.player1Id, userId), eq(games.player2Id, userId)))
      .orderBy(desc(games.createdAt));
  }

  async joinGame(gameId: string, player2Id: string, tx?: TransactionClient): Promise<Game> {
    const conn = tx ?? db;
    const [game] = await conn
      .select()
      .from(games)
      .where(eq(games.id, gameId));

    if (!game) {
      throw new Error("Game not found");
    }

    if (game.status !== "waiting") {
      throw new Error("Game is not available to join");
    }

    if (game.player1Id === player2Id) {
      throw new Error("Cannot join your own game");
    }

    const [updated] = await conn
      .update(games)
      .set({
        player2Id,
        status: "in_progress",
        startedAt: new Date(),
      })
      .where(eq(games.id, gameId))
      .returning();

    return updated;
  }

  async startGame(gameId: string): Promise<Game> {
    const [updated] = await db
      .update(games)
      .set({
        status: "in_progress",
        startedAt: new Date(),
      })
      .where(eq(games.id, gameId))
      .returning();

    if (!updated) {
      throw new Error("Game not found");
    }

    return updated;
  }

  async completeGame(gameId: string, winnerId: string, tx?: TransactionClient): Promise<Game> {
    const conn = tx ?? db;
    const [updated] = await conn
      .update(games)
      .set({
        status: "completed",
        winnerId,
        completedAt: new Date(),
      })
      .where(eq(games.id, gameId))
      .returning();

    if (!updated) {
      throw new Error("Game not found");
    }

    return updated;
  }

  async cancelGame(gameId: string, tx?: TransactionClient): Promise<Game> {
    const conn = tx ?? db;
    const [updated] = await conn
      .update(games)
      .set({
        status: "cancelled",
        completedAt: new Date(),
      })
      .where(eq(games.id, gameId))
      .returning();

    if (!updated) {
      throw new Error("Game not found");
    }

    return updated;
  }

  async createGameMatch(match: InsertGameMatch): Promise<GameMatch> {
    const [created] = await db.insert(gameMatches).values(match).returning();
    return created;
  }

  async getGameMatches(gameId: string): Promise<GameMatch[]> {
    return await db
      .select()
      .from(gameMatches)
      .where(eq(gameMatches.gameId, gameId))
      .orderBy(gameMatches.roundNumber);
  }

  async getOrCreateGameScore(userId: string, gameType: string): Promise<GameScore> {
    const [existing] = await db
      .select()
      .from(gameScores)
      .where(and(eq(gameScores.userId, userId), eq(gameScores.gameType, gameType as any)));
    
    if (existing) return existing;
    
    const [created] = await db
      .insert(gameScores)
      .values({
        userId,
        gameType: gameType as any,
        totalScore: 0,
        gamesPlayed: 0,
        gamesWon: 0,
        highScore: 0,
        totalEarnings: "0.00",
      })
      .returning();
    return created;
  }

  async updateGameScore(userId: string, gameType: string, won: boolean, score: number, earnings?: string): Promise<GameScore> {
    const existing = await this.getOrCreateGameScore(userId, gameType);
    
    const newTotalScore = existing.totalScore + score;
    const newGamesPlayed = existing.gamesPlayed + 1;
    const newGamesWon = won ? existing.gamesWon + 1 : existing.gamesWon;
    const newHighScore = score > (existing.highScore || 0) ? score : existing.highScore;
    const newEarnings = earnings 
      ? (parseFloat(existing.totalEarnings || "0") + parseFloat(earnings)).toFixed(2)
      : existing.totalEarnings;
    
    const [updated] = await db
      .update(gameScores)
      .set({
        totalScore: newTotalScore,
        gamesPlayed: newGamesPlayed,
        gamesWon: newGamesWon,
        highScore: newHighScore,
        totalEarnings: newEarnings,
        updatedAt: new Date(),
      })
      .where(eq(gameScores.id, existing.id))
      .returning();
    return updated;
  }

  async getLeaderboard(gameType: string, limit: number = 10): Promise<(GameScore & { user: User })[]> {
    const results = await db
      .select()
      .from(gameScores)
      .leftJoin(users, eq(gameScores.userId, users.id))
      .where(eq(gameScores.gameType, gameType as any))
      .orderBy(desc(gameScores.totalScore))
      .limit(limit);
    
    return results
      .filter(r => r.game_scores && r.users)
      .map(r => ({
        ...r.game_scores!,
        user: r.users!,
      }));
  }

  async getGlobalLeaderboard(limit: number = 10): Promise<any[]> {
    const results = await db
      .select({
        userId: gameScores.userId,
        totalScore: sql<number>`SUM(${gameScores.totalScore})`.as('total'),
        gamesPlayed: sql<number>`SUM(${gameScores.gamesPlayed})`.as('games'),
        gamesWon: sql<number>`SUM(${gameScores.gamesWon})`.as('wins'),
      })
      .from(gameScores)
      .groupBy(gameScores.userId)
      .orderBy(desc(sql`SUM(${gameScores.totalScore})`))
      .limit(limit);
    
    const userIds = results.map(r => r.userId);
    const userResults = await db.select().from(users).where(sql`${users.id} IN (${sql.join(userIds.map(id => sql`${id}`), sql`, `)})`);
    const userMap = new Map(userResults.map(u => [u.id, u]));
    
    return results.map(r => ({
      ...r,
      user: userMap.get(r.userId),
      winRate: r.gamesPlayed > 0 ? Math.round((r.gamesWon / r.gamesPlayed) * 100) : 0,
    }));
  }

  async getTriviaQuestions(limit: number = 10, category?: string): Promise<TriviaQuestion[]> {
    let query = db.select().from(triviaQuestions);
    if (category) {
      query = query.where(eq(triviaQuestions.category, category)) as any;
    }
    return await query.limit(limit);
  }

  async getRandomTriviaQuestion(): Promise<TriviaQuestion | undefined> {
    const [question] = await db
      .select()
      .from(triviaQuestions)
      .orderBy(sql`RANDOM()`)
      .limit(1);
    return question;
  }

  async getTypingTexts(limit: number = 10): Promise<TypingText[]> {
    return await db.select().from(typingTexts).limit(limit);
  }

  async getRandomTypingText(): Promise<TypingText | undefined> {
    const [text] = await db
      .select()
      .from(typingTexts)
      .orderBy(sql`RANDOM()`)
      .limit(1);
    return text;
  }

  async getPriceGuessProducts(limit: number = 10): Promise<PriceGuessProduct[]> {
    return await db.select().from(priceGuessProducts).limit(limit);
  }

  async getRandomPriceGuessProduct(): Promise<PriceGuessProduct | undefined> {
    const [product] = await db
      .select()
      .from(priceGuessProducts)
      .orderBy(sql`RANDOM()`)
      .limit(1);
    return product;
  }

  async seedGameContent(): Promise<void> {
    const existingTrivia = await db.select().from(triviaQuestions).limit(1);
    if (existingTrivia.length === 0) {
      await db.insert(triviaQuestions).values([
        { question: "What is the capital of Nigeria?", options: ["Lagos", "Abuja", "Kano", "Port Harcourt"], correctAnswer: 1, category: "Geography", difficulty: "easy" },
        { question: "Which Nigerian artist released the song 'Essence'?", options: ["Davido", "Wizkid", "Burna Boy", "Olamide"], correctAnswer: 1, category: "Music", difficulty: "easy" },
        { question: "What year did Nigeria gain independence?", options: ["1958", "1960", "1963", "1970"], correctAnswer: 1, category: "History", difficulty: "easy" },
      ]);
    }

    const existingTexts = await db.select().from(typingTexts).limit(1);
    if (existingTexts.length === 0) {
      await db.insert(typingTexts).values([
        { text: "The quick brown fox jumps over the lazy dog.", wordCount: 9, difficulty: "easy" },
        { text: "Pack my box with five dozen liquor jugs.", wordCount: 8, difficulty: "easy" },
      ]);
    }

    const existingProducts = await db.select().from(priceGuessProducts).limit(1);
    if (existingProducts.length === 0) {
      await db.insert(priceGuessProducts).values([
        { name: "iPhone 15 Pro Max", actualPrice: "1850000.00", category: "Electronics", difficulty: "medium" },
        { name: "Samsung Galaxy S24 Ultra", actualPrice: "1650000.00", category: "Electronics", difficulty: "medium" },
      ]);
    }
  }
}
