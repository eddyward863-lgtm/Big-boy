import type { Express } from "express";
import { 
  calculatePricingFromSellerPrice, 
  getCommissionRate, 
  getSecurityDepositAmount 
} from "../../pricing";

export function registerPricingRoutes(app: Express): void {

  app.post('/api/pricing/calculate', (req, res) => {
    try {
      const { sellerPrice, paymentMethod } = req.body;
      
      if (!sellerPrice || isNaN(parseFloat(sellerPrice))) {
        return res.status(400).json({ message: "Valid seller price is required" });
      }

      const pricing = calculatePricingFromSellerPrice(
        parseFloat(sellerPrice),
        paymentMethod || 'CARD'
      );

      res.json(pricing);
    } catch (error) {
      console.error("Error calculating pricing:", error);
      res.status(500).json({ message: "Failed to calculate pricing" });
    }
  });

  app.get('/api/pricing/config', (req, res) => {
    res.json({
      commissionRate: getCommissionRate(),
      securityDepositAmount: getSecurityDepositAmount(),
    });
  });
}
