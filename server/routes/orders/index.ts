import { Router, type Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";
import { createOrderSchema, updateOrderStatusSchema } from "../../../shared/schema";
import { calculatePricingFromSellerPrice } from "../../pricing";
import { sendOrderEmail } from "../../email-service";
import {
  getUserId,
  requireEmailVerified,
  createAndBroadcastNotification,
} from "../common";

const router = Router();

function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `EKSU-${timestamp}-${random}`;
}

const validStatusTransitions: Record<string, string[]> = {
  'pending': ['paid', 'cancelled'],
  'paid': ['seller_confirmed', 'cancelled', 'disputed'],
  'seller_confirmed': ['preparing', 'cancelled', 'disputed'],
  'preparing': ['ready_for_pickup', 'cancelled', 'disputed'],
  'ready_for_pickup': ['shipped', 'out_for_delivery', 'delivered', 'cancelled', 'disputed'],
  'shipped': ['out_for_delivery', 'delivered', 'cancelled', 'disputed'],
  'out_for_delivery': ['delivered', 'cancelled', 'disputed'],
  'delivered': ['buyer_confirmed', 'disputed'],
  'buyer_confirmed': ['completed'],
  'completed': [],
  'cancelled': [],
  'disputed': ['refunded', 'completed'],
  'refunded': [],
};

const statusTransitionPermissions: Record<string, 'buyer' | 'seller' | 'both' | 'system'> = {
  'paid': 'system',
  'seller_confirmed': 'seller',
  'preparing': 'seller',
  'ready_for_pickup': 'seller',
  'shipped': 'seller',
  'out_for_delivery': 'seller',
  'delivered': 'seller',
  'buyer_confirmed': 'buyer',
  'completed': 'system',
  'cancelled': 'both',
  'disputed': 'both',
  'refunded': 'system',
};

router.post("/orders", isAuthenticated, requireEmailVerified, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const validationResult = createOrderSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({ 
        message: "Validation failed", 
        errors: validationResult.error.flatten().fieldErrors 
      });
    }

    const { productId, deliveryMethod, deliveryAddress, deliveryLocation, deliveryNotes, negotiationId } = validationResult.data;

    const product = await storage.getProduct(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    if (!product.isAvailable) {
      return res.status(400).json({ message: "Product is not available" });
    }

    if (product.sellerId === userId) {
      return res.status(400).json({ message: "You cannot purchase your own product" });
    }

    let itemPriceNum = parseFloat(product.price as string);
    
    if (negotiationId) {
      const negotiation = await storage.getNegotiation(negotiationId);
      if (negotiation && negotiation.status === 'accepted' && negotiation.buyerId === userId) {
        const negotiatedPrice = negotiation.counterOfferPrice || negotiation.offerPrice;
        itemPriceNum = parseFloat(negotiatedPrice as string);
      }
    }

    const pricing = calculatePricingFromSellerPrice(itemPriceNum);
    
    const orderNumber = generateOrderNumber();

    const order = await storage.createOrder({
      orderNumber,
      buyerId: userId,
      sellerId: product.sellerId,
      productId,
      itemPrice: itemPriceNum.toFixed(2),
      platformFee: pricing.platformCommission.toFixed(2),
      paymentFee: pricing.paymentFee.toFixed(2),
      deliveryFee: "0.00",
      totalAmount: pricing.buyerPays.toFixed(2),
      sellerEarnings: pricing.sellerReceives.toFixed(2),
      negotiationId: negotiationId || null,
      status: "pending",
      deliveryMethod: deliveryMethod || "campus_meetup",
      deliveryAddress: deliveryAddress || null,
      deliveryLocation: deliveryLocation || null,
      deliveryNotes: deliveryNotes || null,
    });

    await storage.addOrderStatusHistory({
      orderId: order.id,
      fromStatus: null,
      toStatus: "pending",
      changedBy: userId,
      notes: "Order created",
    });

    const buyer = await storage.getUser(userId);
    if (buyer) {
      const buyerName = buyer.firstName && buyer.lastName 
        ? `${buyer.firstName} ${buyer.lastName}` 
        : buyer.email;
      
      await createAndBroadcastNotification({
        userId: product.sellerId,
        type: "order_placed",
        title: "New Order Received",
        message: `${buyerName} placed an order for "${product.title}" - Order #${orderNumber}`,
        link: `/seller-dashboard`,
        relatedUserId: userId,
        relatedProductId: productId,
      });
    }

    res.status(201).json(order);
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ message: "Failed to create order" });
  }
});

router.get("/orders/buyer", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const orders = await storage.getBuyerOrders(userId);
    res.json(orders);
  } catch (error) {
    console.error("Error fetching buyer orders:", error);
    res.status(500).json({ message: "Failed to fetch orders" });
  }
});

router.get("/orders/seller", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const orders = await storage.getSellerOrders(userId);
    res.json(orders);
  } catch (error) {
    console.error("Error fetching seller orders:", error);
    res.status(500).json({ message: "Failed to fetch orders" });
  }
});

router.get("/orders/:id", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { id } = req.params;
    const order = await storage.getOrder(id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.buyerId !== userId && order.sellerId !== userId) {
      return res.status(403).json({ message: "You don't have permission to view this order" });
    }

    res.json(order);
  } catch (error) {
    console.error("Error fetching order:", error);
    res.status(500).json({ message: "Failed to fetch order" });
  }
});

router.put("/orders/:id/status", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { id } = req.params;
    const validationResult = updateOrderStatusSchema.safeParse({ orderId: id, ...req.body });
    if (!validationResult.success) {
      return res.status(400).json({ 
        message: "Validation failed", 
        errors: validationResult.error.flatten().fieldErrors 
      });
    }

    const { status, notes } = validationResult.data;

    const order = await storage.getOrder(id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const isBuyer = order.buyerId === userId;
    const isSeller = order.sellerId === userId;

    if (!isBuyer && !isSeller) {
      return res.status(403).json({ message: "You don't have permission to update this order" });
    }

    const currentStatus = order.status;
    const allowedTransitions = validStatusTransitions[currentStatus] || [];
    
    if (!allowedTransitions.includes(status)) {
      return res.status(400).json({ 
        message: `Cannot transition from '${currentStatus}' to '${status}'`,
        allowedTransitions 
      });
    }

    const requiredRole = statusTransitionPermissions[status];
    if (requiredRole === 'buyer' && !isBuyer) {
      return res.status(403).json({ message: "Only the buyer can set this status" });
    }
    if (requiredRole === 'seller' && !isSeller) {
      return res.status(403).json({ message: "Only the seller can set this status" });
    }
    if (requiredRole === 'system') {
      return res.status(403).json({ message: "This status can only be set by the system" });
    }

    const updatedOrder = await storage.updateOrderStatus(id, status, userId, notes);

    try {
      const buyer = order.buyerId ? await storage.getUser(order.buyerId) : null;
      const seller = order.sellerId ? await storage.getUser(order.sellerId) : null;
      const product = order.productId ? await storage.getProduct(order.productId) : null;
      
      if (buyer && product && seller) {
        const statusMessages: Record<string, 'confirmation' | 'shipped' | 'delivered' | 'completed'> = {
          'awaiting_payment': 'confirmation',
          'confirmed': 'confirmation',
          'shipped': 'shipped',
          'delivered': 'delivered',
          'completed': 'completed',
        };
        
        const emailType = statusMessages[status] || 'confirmation';
        const sellerName = seller.firstName && seller.lastName ? `${seller.firstName} ${seller.lastName}` : seller.username || seller.email;
        const buyerDisplayName = buyer.firstName || undefined;
        
        sendOrderEmail(buyer.email, {
          orderId: id,
          productName: product.title,
          totalAmount: order.totalAmount.toString(),
          sellerName,
          buyerName: buyerDisplayName,
          type: emailType,
        }).catch(err => console.error("Failed to send buyer order email:", err));
        
        const buyerName = buyer.firstName && buyer.lastName ? `${buyer.firstName} ${buyer.lastName}` : buyer.username || buyer.email;
        sendOrderEmail(seller.email, {
          orderId: id,
          productName: product.title,
          totalAmount: order.totalAmount.toString(),
          sellerName: buyerName,
          type: emailType,
        }).catch(err => console.error("Failed to send seller order email:", err));
      }
    } catch (emailErr) {
      console.error("Error sending order emails:", emailErr);
    }

    res.json(updatedOrder);
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ message: "Failed to update order status" });
  }
});

router.get("/orders/:id/history", isAuthenticated, async (req: any, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { id } = req.params;
    const order = await storage.getOrder(id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.buyerId !== userId && order.sellerId !== userId) {
      return res.status(403).json({ message: "You don't have permission to view this order history" });
    }

    const history = await storage.getOrderStatusHistory(id);
    res.json(history);
  } catch (error) {
    console.error("Error fetching order history:", error);
    res.status(500).json({ message: "Failed to fetch order history" });
  }
});

export function registerOrderRoutes(app: Express) {
  app.use("/api", router);
}
