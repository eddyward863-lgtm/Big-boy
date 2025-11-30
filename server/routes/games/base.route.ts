import type { Express, Router } from "express";
import { z } from "zod";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { createGameSchema, completeGameSchema } from "../../../shared/schema";
import { getUserId } from "../common";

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

      const wallet = await storage.getOrCreateWallet(userId);
      if (parseFloat(wallet.balance) < stakeAmount) {
        return res.status(400).json({ 
          message: `Insufficient balance. You need ${stakeAmount} but have ${wallet.balance}` 
        });
      }

      await storage.updateWalletBalance(userId, validated.stakeAmount, 'subtract');

      await storage.createTransaction({
        walletId: wallet.id,
        type: 'escrow_hold',
        amount: validated.stakeAmount,
        description: `Game stake for ${validated.gameType.replace('_', ' ')}`,
        status: 'completed',
      });

      const game = await storage.createGame({
        gameType: validated.gameType,
        player1Id: userId,
        stakeAmount: validated.stakeAmount,
      });

      res.json(game);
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

      const wallet = await storage.getOrCreateWallet(userId);
      if (parseFloat(wallet.balance) < stakeAmount) {
        return res.status(400).json({ 
          message: `Insufficient balance. You need ${stakeAmount} but have ${wallet.balance}` 
        });
      }

      await storage.updateWalletBalance(userId, existingGame.stakeAmount, 'subtract');

      await storage.createTransaction({
        walletId: wallet.id,
        type: 'escrow_hold',
        amount: existingGame.stakeAmount,
        description: `Game stake for ${existingGame.gameType.replace('_', ' ')}`,
        status: 'completed',
      });

      const game = await storage.joinGame(gameId, userId);

      res.json(game);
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

      const completedGame = await storage.completeGame(gameId, validated.winnerId);

      const winnerWallet = await storage.getOrCreateWallet(validated.winnerId);
      await storage.updateWalletBalance(validated.winnerId, winnerPrize.toFixed(2), 'add');

      await storage.createTransaction({
        walletId: winnerWallet.id,
        type: 'escrow_release',
        amount: winnerPrize.toFixed(2),
        description: `${game.gameType.replace('_', ' ')} game winnings`,
        status: 'completed',
      });

      res.json({
        game: completedGame,
        winnings: winnerPrize,
        platformFee,
      });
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

      const wallet = await storage.getOrCreateWallet(userId);
      await storage.updateWalletBalance(userId, game.stakeAmount, 'add');

      await storage.createTransaction({
        walletId: wallet.id,
        type: 'refund',
        amount: game.stakeAmount,
        description: `Refund for cancelled ${game.gameType.replace('_', ' ')} game`,
        status: 'completed',
      });

      const cancelledGame = await storage.cancelGame(gameId);

      res.json(cancelledGame);
    } catch (error) {
      console.error("Error cancelling game:", error);
      res.status(500).json({ message: "Failed to cancel game" });
    }
  });
}
