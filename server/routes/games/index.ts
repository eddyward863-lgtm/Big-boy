import { Router, type Express } from "express";
import { registerBaseRoutes } from "./base.route";
import { registerWordGameRoutes } from "./word-games.route";
import { registerLeaderboardRoutes } from "./leaderboard.route";
import { registerTriviaRoutes } from "./trivia.route";

const router = Router();

registerWordGameRoutes(router);
registerLeaderboardRoutes(router);
registerTriviaRoutes(router);
registerBaseRoutes(router);

export function registerGamesRoutes(app: Express) {
  app.use("/api", router);
}
