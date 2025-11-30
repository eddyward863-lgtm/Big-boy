import type { Express } from "express";
import { registerSetupRoutes } from "./setup.route";
import { registerStatsRoutes } from "./stats.route";
import { registerPricingRoutes } from "./pricing.route";
import { registerApiKeysRoutes } from "./api-keys.route";
import { registerWithdrawalsRoutes } from "./withdrawals.route";
import { registerStoreRoutes } from "./store.route";

export function registerResellerRoutes(app: Express): void {
  registerSetupRoutes(app);
  registerStatsRoutes(app);
  registerPricingRoutes(app);
  registerApiKeysRoutes(app);
  registerWithdrawalsRoutes(app);
  registerStoreRoutes(app);
}

export { registerSetupRoutes } from "./setup.route";
export { registerStatsRoutes } from "./stats.route";
export { registerPricingRoutes } from "./pricing.route";
export { registerApiKeysRoutes } from "./api-keys.route";
export { registerWithdrawalsRoutes } from "./withdrawals.route";
export { registerStoreRoutes } from "./store.route";
