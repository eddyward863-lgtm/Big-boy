import type { Express, Router } from "express";
import { isAuthenticated } from "../../auth";
import { storage } from "../../storage";
import { requireEmailVerified } from "../common";

export function registerNegotiationRoutes(app: Express | Router): void {
  app.post('/api/negotiations', isAuthenticated, requireEmailVerified, async (req: any, res) => {
    try {
      const userId = req.user.id;

      const { productId, offerPrice, message } = req.body;

      if (!productId) {
        return res.status(400).json({ message: "Product ID is required" });
      }
      if (!offerPrice || isNaN(parseFloat(offerPrice))) {
        return res.status(400).json({ message: "Valid offer price is required" });
      }

      const offerPriceNum = parseFloat(offerPrice);

      if (offerPriceNum <= 0) {
        return res.status(400).json({ message: "Offer price must be greater than 0" });
      }

      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      if (!product.isAvailable || product.isSold) {
        return res.status(400).json({ message: "Product is not available for negotiation" });
      }

      if (product.sellerId === userId) {
        return res.status(400).json({ message: "You cannot make an offer on your own product" });
      }

      const originalPrice = parseFloat(product.price);
      if (offerPriceNum > originalPrice) {
        return res.status(400).json({ message: "Offer price cannot be higher than the original price" });
      }

      const negotiation = await storage.createNegotiation({
        productId,
        buyerId: userId,
        sellerId: product.sellerId,
        originalPrice: product.price,
        offerPrice: offerPriceNum.toFixed(2),
        message: message || null,
        status: 'pending',
      });

      res.status(201).json({
        ...negotiation,
        product: {
          id: product.id,
          title: product.title,
          price: product.price,
          images: product.images,
        },
      });
    } catch (error) {
      console.error("Error creating negotiation:", error);
      res.status(500).json({ message: "Failed to create negotiation" });
    }
  });

  app.get('/api/negotiations/received', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const statusFilter = req.query.status as string | undefined;

      const negotiations = await storage.getUserNegotiations(userId);
      
      let receivedNegotiations = negotiations.filter(n => n.sellerId === userId);

      if (statusFilter) {
        receivedNegotiations = receivedNegotiations.filter(n => n.status === statusFilter);
      }

      const enrichedNegotiations = await Promise.all(
        receivedNegotiations.map(async (negotiation) => {
          const product = await storage.getProduct(negotiation.productId);
          const buyer = await storage.getUser(negotiation.buyerId);
          return {
            ...negotiation,
            product: product ? {
              id: product.id,
              title: product.title,
              price: product.price,
              images: product.images,
            } : null,
            buyer: buyer ? {
              id: buyer.id,
              firstName: buyer.firstName,
              lastName: buyer.lastName,
              profileImageUrl: buyer.profileImageUrl,
            } : null,
          };
        })
      );

      res.json(enrichedNegotiations);
    } catch (error) {
      console.error("Error fetching received negotiations:", error);
      res.status(500).json({ message: "Failed to fetch received negotiations" });
    }
  });

  app.get('/api/negotiations/sent', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;

      const negotiations = await storage.getUserNegotiations(userId);
      
      const sentNegotiations = negotiations.filter(n => n.buyerId === userId);

      const enrichedNegotiations = await Promise.all(
        sentNegotiations.map(async (negotiation) => {
          const product = await storage.getProduct(negotiation.productId);
          const seller = await storage.getUser(negotiation.sellerId);
          return {
            ...negotiation,
            product: product ? {
              id: product.id,
              title: product.title,
              price: product.price,
              images: product.images,
            } : null,
            seller: seller ? {
              id: seller.id,
              firstName: seller.firstName,
              lastName: seller.lastName,
              profileImageUrl: seller.profileImageUrl,
            } : null,
          };
        })
      );

      res.json(enrichedNegotiations);
    } catch (error) {
      console.error("Error fetching sent negotiations:", error);
      res.status(500).json({ message: "Failed to fetch sent negotiations" });
    }
  });

  app.get('/api/negotiations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const negotiation = await storage.getNegotiation(id);
      if (!negotiation) {
        return res.status(404).json({ message: "Negotiation not found" });
      }

      if (negotiation.buyerId !== userId && negotiation.sellerId !== userId) {
        return res.status(403).json({ message: "You do not have access to this negotiation" });
      }

      const product = await storage.getProduct(negotiation.productId);
      const buyer = await storage.getUser(negotiation.buyerId);
      const seller = await storage.getUser(negotiation.sellerId);

      res.json({
        ...negotiation,
        product: product ? {
          id: product.id,
          title: product.title,
          price: product.price,
          images: product.images,
          description: product.description,
        } : null,
        buyer: buyer ? {
          id: buyer.id,
          firstName: buyer.firstName,
          lastName: buyer.lastName,
          profileImageUrl: buyer.profileImageUrl,
        } : null,
        seller: seller ? {
          id: seller.id,
          firstName: seller.firstName,
          lastName: seller.lastName,
          profileImageUrl: seller.profileImageUrl,
        } : null,
      });
    } catch (error) {
      console.error("Error fetching negotiation:", error);
      res.status(500).json({ message: "Failed to fetch negotiation" });
    }
  });

  app.post('/api/negotiations/:id/accept', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const negotiation = await storage.getNegotiation(id);
      if (!negotiation) {
        return res.status(404).json({ message: "Negotiation not found" });
      }

      if (negotiation.sellerId !== userId) {
        return res.status(403).json({ message: "Only the seller can accept an offer" });
      }

      if (negotiation.status !== 'pending') {
        return res.status(400).json({ message: `Cannot accept a negotiation with status '${negotiation.status}'` });
      }

      const updated = await storage.updateNegotiationStatus(id, 'accepted', {
        acceptedAt: new Date(),
      });

      if (!updated) {
        return res.status(500).json({ message: "Failed to update negotiation" });
      }

      res.json(updated);
    } catch (error) {
      console.error("Error accepting negotiation:", error);
      res.status(500).json({ message: "Failed to accept negotiation" });
    }
  });

  app.post('/api/negotiations/:id/reject', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const negotiation = await storage.getNegotiation(id);
      if (!negotiation) {
        return res.status(404).json({ message: "Negotiation not found" });
      }

      if (negotiation.sellerId !== userId) {
        return res.status(403).json({ message: "Only the seller can reject an offer" });
      }

      if (negotiation.status !== 'pending') {
        return res.status(400).json({ message: `Cannot reject a negotiation with status '${negotiation.status}'` });
      }

      const updated = await storage.updateNegotiationStatus(id, 'rejected', {
        rejectedAt: new Date(),
      });

      if (!updated) {
        return res.status(500).json({ message: "Failed to update negotiation" });
      }

      res.json(updated);
    } catch (error) {
      console.error("Error rejecting negotiation:", error);
      res.status(500).json({ message: "Failed to reject negotiation" });
    }
  });

  app.post('/api/negotiations/:id/counter', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      const { counterPrice, counterMessage } = req.body;

      if (!counterPrice || isNaN(parseFloat(counterPrice))) {
        return res.status(400).json({ message: "Valid counter price is required" });
      }

      const counterPriceNum = parseFloat(counterPrice);
      if (counterPriceNum <= 0) {
        return res.status(400).json({ message: "Counter price must be greater than 0" });
      }

      const negotiation = await storage.getNegotiation(id);
      if (!negotiation) {
        return res.status(404).json({ message: "Negotiation not found" });
      }

      if (negotiation.sellerId !== userId) {
        return res.status(403).json({ message: "Only the seller can make a counter offer" });
      }

      if (negotiation.status !== 'pending') {
        return res.status(400).json({ message: `Cannot counter a negotiation with status '${negotiation.status}'` });
      }

      const offerPriceNum = parseFloat(negotiation.offerPrice);
      const originalPriceNum = parseFloat(negotiation.originalPrice);
      
      if (counterPriceNum < offerPriceNum) {
        return res.status(400).json({ message: "Counter price cannot be lower than the buyer's offer" });
      }
      if (counterPriceNum > originalPriceNum) {
        return res.status(400).json({ message: "Counter price cannot be higher than the original price" });
      }

      const updated = await storage.updateNegotiationStatus(id, 'countered', {
        counterOfferPrice: counterPriceNum.toFixed(2),
        sellerMessage: counterMessage || null,
        rejectedAt: new Date(),
      });

      if (!updated) {
        return res.status(500).json({ message: "Failed to update negotiation" });
      }

      res.json(updated);
    } catch (error) {
      console.error("Error creating counter offer:", error);
      res.status(500).json({ message: "Failed to create counter offer" });
    }
  });

  app.post('/api/negotiations/:id/cancel', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const negotiation = await storage.getNegotiation(id);
      if (!negotiation) {
        return res.status(404).json({ message: "Negotiation not found" });
      }

      if (negotiation.buyerId !== userId) {
        return res.status(403).json({ message: "Only the buyer can cancel an offer" });
      }

      if (negotiation.status !== 'pending') {
        return res.status(400).json({ message: `Cannot cancel a negotiation with status '${negotiation.status}'` });
      }

      const updated = await storage.updateNegotiationStatus(id, 'cancelled', {});

      if (!updated) {
        return res.status(500).json({ message: "Failed to update negotiation" });
      }

      res.json(updated);
    } catch (error) {
      console.error("Error cancelling negotiation:", error);
      res.status(500).json({ message: "Failed to cancel negotiation" });
    }
  });
}
