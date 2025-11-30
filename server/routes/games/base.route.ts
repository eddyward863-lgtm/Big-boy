import type { Express, Router } from "express";
import { z } from "zod";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { createGameSchema, completeGameSchema } from "../../../shared/schema";
import { getUserId } from "../common";
import { tokensStorage } from "../../storage/tokens/tokens.storage";
import { db } from "../../db";

export function registerBaseRoutes(app: Express | Router) {
  app.get("/games", isAuthenticated, async (req: any, res) => {
    try {
      const { gameType } = req.query;
      const games = await storage.getAvailableGames(gameType as string | undefined);
      res.json(games);
    } catch (error) {
      console.error("Error fetching games:", error);
      res.status(500).json({ message: "Failed to fetch games" });
    }
  });

  app.get("/games/history", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const games = await storage.getUserGames(userId);
      res.json(games);
    } catch (error) {
      console.error("Error fetching game history:", error);
      res.status(500).json({ message: "Failed to fetch game history" });
    }
  });

  app.get("/games/:id", isAuthenticated, async (req: any, res) => {
    try {
      const game = await storage.getGame(req.params.id);
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }
      res.json(game);
    } catch (error) {
      console.error("Error fetching game:", error);
      res.status(500).json({ message: "Failed to fetch game" });
    }
  });

  app.post("/games/create", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validated = createGameSchema.parse(req.body);
      const stakeAmount = parseFloat(validated.stakeAmount);

      const tokenWallet = await tokensStorage.getOrCreateWallet(userId);
      if (tokenWallet.balance < stakeAmount) {
        return res.status(400).json({ 
          message: `Insufficient tokens. You need ${stakeAmount} but have ${tokenWallet.balance} tokens` 
        });
      }

      const result = await db.transaction(async (tx) => {
        await tokensStorage.deductTokens(
          tokenWallet.id,
          stakeAmount,
          'game_stake',
          `Game stake for ${validated.gameType.replace('_', ' ')}`,
          tx
        );

        const game = await storage.createGame({
          gameType: validated.gameType,
          player1Id: userId,
          stakeAmount: validated.stakeAmount,
        });

        return game;
      });

      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error creating game:", error);
      res.status(500).json({ message: "Failed to create game" });
    }
  });

  app.post("/games/join/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const gameId = req.params.id;

      const existingGame = await storage.getGame(gameId);
      if (!existingGame) {
        return res.status(404).json({ message: "Game not found" });
      }

      if (existingGame.status !== "waiting") {
        return res.status(400).json({ message: "Game is no longer available" });
      }

      if (existingGame.player1Id === userId) {
        return res.status(400).json({ message: "Cannot join your own game" });
      }

      const stakeAmount = parseFloat(existingGame.stakeAmount);

      const tokenWallet = await tokensStorage.getOrCreateWallet(userId);
      if (tokenWallet.balance < stakeAmount) {
        return res.status(400).json({ 
          message: `Insufficient tokens. You need ${stakeAmount} but have ${tokenWallet.balance} tokens` 
        });
      }

      const result = await db.transaction(async (tx) => {
        await tokensStorage.deductTokens(
          tokenWallet.id,
          stakeAmount,
          'game_stake',
          `Game stake for ${existingGame.gameType.replace('_', ' ')}`,
          tx
        );

        const game = await storage.joinGame(gameId, userId);
        return game;
      });

      res.json(result);
    } catch (error) {
      console.error("Error joining game:", error);
      res.status(500).json({ message: error instanceof Error ? error.message : "Failed to join game" });
    }
  });

  app.post("/games/:id/complete", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const gameId = req.params.id;
      const validated = completeGameSchema.parse(req.body);

      const game = await storage.getGame(gameId);
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }

      if (game.player1Id !== userId && game.player2Id !== userId) {
        return res.status(403).json({ message: "You are not a player in this game" });
      }

      if (game.status !== "in_progress") {
        return res.status(400).json({ message: "Game is not in progress" });
      }

      if (validated.winnerId !== game.player1Id && validated.winnerId !== game.player2Id) {
        return res.status(400).json({ message: "Invalid winner" });
      }

      const totalStake = parseFloat(game.stakeAmount) * 2;
      const platformFee = totalStake * 0.05;
      const winnerPrize = totalStake - platformFee;

      const result = await db.transaction(async (tx) => {
        const completedGame = await storage.completeGame(gameId, validated.winnerId);

        const winnerWallet = await tokensStorage.getOrCreateWallet(validated.winnerId, tx);
        await tokensStorage.addTokens(
          winnerWallet.id,
          winnerPrize,
          'game_win',
          `${game.gameType.replace('_', ' ')} game winnings`,
          tx
        );

        return { game: completedGame, winnings: winnerPrize, platformFee };
      });

      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error completing game:", error);
      res.status(500).json({ message: "Failed to complete game" });
    }
  });

  app.post("/games/:id/cancel", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const gameId = req.params.id;

      const game = await storage.getGame(gameId);
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }

      if (game.player1Id !== userId) {
        return res.status(403).json({ message: "Only the game creator can cancel" });
      }

      if (game.status !== "waiting") {
        return res.status(400).json({ message: "Cannot cancel a game that has already started" });
      }

      const result = await db.transaction(async (tx) => {
        const tokenWallet = await tokensStorage.getOrCreateWallet(userId, tx);
        await tokensStorage.addTokens(
          tokenWallet.id,
          parseFloat(game.stakeAmount),
          'game_refund',
          `Refund for cancelled ${game.gameType.replace('_', ' ')} game`,
          tx
        );

        const cancelledGame = await storage.cancelGame(gameId);
        return cancelledGame;
      });

      res.json(result);
    } catch (error) {
      console.error("Error cancelling game:", error);
      res.status(500).json({ message: "Failed to cancel game" });
    }
  });

  app.post("/games/single-player/start", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { gameType, stakeAmount, isPractice } = req.body;
      const stake = parseFloat(stakeAmount || "0");

      if (!isPractice && stake > 0) {
        const tokenWallet = await tokensStorage.getOrCreateWallet(userId);
        if (tokenWallet.balance < stake) {
          return res.status(400).json({ 
            message: `Insufficient tokens. You need ${stake} but have ${tokenWallet.balance} tokens` 
          });
        }

        await db.transaction(async (tx) => {
          await tokensStorage.deductTokens(
            tokenWallet.id,
            stake,
            'game_stake',
            `Single-player ${gameType.replace('_', ' ')} stake`,
            tx
          );
        });
      }

      res.json({ 
        success: true, 
        gameType, 
        stakeAmount: stake, 
        isPractice 
      });
    } catch (error) {
      console.error("Error starting single player game:", error);
      res.status(500).json({ message: "Failed to start game" });
    }
  });

  app.post("/games/single-player/complete", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { gameType, stakeAmount, won, isPractice, score } = req.body;
      const stake = parseFloat(stakeAmount || "0");

      if (!isPractice && stake > 0 && won) {
        const platformFee = stake * 0.05;
        const winnings = (stake * 2) - platformFee;

        await db.transaction(async (tx) => {
          const tokenWallet = await tokensStorage.getOrCreateWallet(userId, tx);
          await tokensStorage.addTokens(
            tokenWallet.id,
            winnings,
            'game_win',
            `Single-player ${gameType.replace('_', ' ')} winnings`,
            tx
          );
        });

        res.json({ 
          success: true, 
          won: true, 
          winnings, 
          platformFee,
          score 
        });
      } else {
        res.json({ 
          success: true, 
          won, 
          winnings: 0, 
          score 
        });
      }
    } catch (error) {
      console.error("Error completing single player game:", error);
      res.status(500).json({ message: "Failed to complete game" });
    }
  });
}
