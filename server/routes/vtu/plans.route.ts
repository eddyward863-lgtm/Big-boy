import type { Express } from "express";
import {
  getAllDataPlans,
  getDiscountInfo,
  NETWORK_INFO,
  getAllCablePlans,
  getCablePlansByProvider,
  getExamPins,
  getDiscos,
  CABLE_PROVIDER_INFO,
  type DataPlan,
} from "../../inlomax";

export function registerPlanRoutes(app: Express): void {
  app.get("/api/vtu/plans", async (req, res) => {
    try {
      const { network, planType } = req.query;
      const discountInfo = getDiscountInfo();
      
      let plans: DataPlan[] = getAllDataPlans();
      
      if (network && typeof network === "string") {
        const validNetworks = ["mtn", "glo", "airtel", "9mobile"];
        if (validNetworks.includes(network.toLowerCase())) {
          plans = plans.filter(p => p.network === network.toLowerCase());
        }
      }
      
      if (planType && typeof planType === "string") {
        plans = plans.filter(p => p.planType === planType.toLowerCase());
      }
      
      const plansWithSavings = plans.map(plan => ({
        ...plan,
        marketPrice: plan.marketPrice,
        savingsAmount: plan.savingsAmount,
        savingsPercentage: plan.savingsPercentage,
        formattedSavings: `${plan.savingsPercentage}% OFF`,
      }));
      
      res.json({
        plans: plansWithSavings,
        discount: discountInfo,
        networks: NETWORK_INFO,
        totalPlans: plansWithSavings.length,
      });
    } catch (error) {
      console.error("Error fetching VTU plans:", error);
      res.status(500).json({ message: "Failed to fetch VTU plans" });
    }
  });

  app.get("/api/vtu/cable/plans", async (req, res) => {
    try {
      const plans = getAllCablePlans();
      res.json({
        plans,
        providers: CABLE_PROVIDER_INFO,
        totalPlans: plans.length,
      });
    } catch (error) {
      console.error("Error fetching cable TV plans:", error);
      res.status(500).json({ message: "Failed to fetch cable TV plans" });
    }
  });

  app.get("/api/vtu/cable/plans/:provider", async (req, res) => {
    try {
      const { provider } = req.params;
      const validProviders = ["dstv", "gotv", "startimes"];
      
      if (!validProviders.includes(provider.toLowerCase())) {
        return res.status(400).json({ 
          message: "Invalid provider. Supported providers: dstv, gotv, startimes" 
        });
      }

      const plans = getCablePlansByProvider(provider.toLowerCase() as any);
      const providerInfo = CABLE_PROVIDER_INFO[provider.toLowerCase() as keyof typeof CABLE_PROVIDER_INFO];
      
      res.json({
        provider: providerInfo,
        plans,
        totalPlans: plans.length,
      });
    } catch (error) {
      console.error("Error fetching cable TV plans by provider:", error);
      res.status(500).json({ message: "Failed to fetch cable TV plans" });
    }
  });

  app.get("/api/vtu/exam-pins", async (req, res) => {
    try {
      const examPins = getExamPins();
      res.json({
        examPins,
        totalTypes: examPins.length,
      });
    } catch (error) {
      console.error("Error fetching exam pins:", error);
      res.status(500).json({ message: "Failed to fetch exam pins" });
    }
  });

  app.get("/api/vtu/electricity/discos", async (req, res) => {
    try {
      const discos = getDiscos();
      res.json({
        discos,
        totalDiscos: discos.length,
      });
    } catch (error) {
      console.error("Error fetching DISCOs:", error);
      res.status(500).json({ message: "Failed to fetch electricity companies" });
    }
  });
}
