import type { Express } from "express";
import { registerBalanceRoutes } from "./balance.route";
import { registerDepositRoutes } from "./deposit.route";
import { registerWithdrawRoutes } from "./withdraw.route";
import { registerSquadWebhookRoutes } from "./squad-webhook.route";
import { registerOrderRoutes } from "./orders.route";
import { registerNegotiationRoutes } from "./negotiations.route";

export function registerWalletRoutes(app: Express): void {
  registerBalanceRoutes(app);
  registerDepositRoutes(app);
  registerWithdrawRoutes(app);
  registerSquadWebhookRoutes(app);
  registerOrderRoutes(app);
  registerNegotiationRoutes(app);
}

export { registerBalanceRoutes } from "./balance.route";
export { registerDepositRoutes } from "./deposit.route";
export { registerWithdrawRoutes } from "./withdraw.route";
export { registerSquadWebhookRoutes } from "./squad-webhook.route";
export { registerOrderRoutes } from "./orders.route";
export { registerNegotiationRoutes } from "./negotiations.route";
