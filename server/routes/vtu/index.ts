import type { Express } from "express";
import { registerBeneficiaryRoutes } from "./beneficiaries.route";
import { registerPlanRoutes } from "./plans.route";
import { registerDataPurchaseRoutes } from "./purchase-data.route";
import { registerAirtimePurchaseRoutes } from "./purchase-airtime.route";
import { registerBillsRoutes } from "./bills.route";
import { registerTransactionRoutes } from "./transactions.route";
import { registerScheduleRoutes } from "./schedules.route";
import { registerGiftDataRoutes } from "./gift-data.route";
import { registerBulkRoutes } from "./bulk.route";
import { registerAdminVtuRoutes } from "./admin.route";

export function registerVtuRoutes(app: Express): void {
  registerBeneficiaryRoutes(app);
  registerPlanRoutes(app);
  registerDataPurchaseRoutes(app);
  registerAirtimePurchaseRoutes(app);
  registerBillsRoutes(app);
  registerTransactionRoutes(app);
  registerScheduleRoutes(app);
  registerGiftDataRoutes(app);
  registerBulkRoutes(app);
  registerAdminVtuRoutes(app);
}
