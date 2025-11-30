import type { Express } from "express";
import { isAuthenticated } from "../../auth";
import { storage } from "../../storage";

const loginStreakRateLimits: Map<string, { count: number; windowStart: number }> = new Map();
const STREAK_RATE_LIMIT_WINDOW_MS = 60 * 1000;
const STREAK_RATE_LIMIT_MAX_REQUESTS = 5;

function getClientIp(req: any): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    const ips = forwarded.split(',').map((ip: string) => ip.trim());
    return ips[0];
  }
  return req.ip || req.connection?.remoteAddress || 'unknown';
}

function checkStreakRateLimit(userId: string): { allowed: boolean; remaining: number; resetIn: number } {
  const now = Date.now();
  const userLimit = loginStreakRateLimits.get(userId);
  
  if (!userLimit || (now - userLimit.windowStart) > STREAK_RATE_LIMIT_WINDOW_MS) {
    loginStreakRateLimits.set(userId, { count: 1, windowStart: now });
    return { allowed: true, remaining: STREAK_RATE_LIMIT_MAX_REQUESTS - 1, resetIn: STREAK_RATE_LIMIT_WINDOW_MS };
  }
  
  if (userLimit.count >= STREAK_RATE_LIMIT_MAX_REQUESTS) {
    const resetIn = STREAK_RATE_LIMIT_WINDOW_MS - (now - userLimit.windowStart);
    return { allowed: false, remaining: 0, resetIn };
  }
  
  userLimit.count++;
  loginStreakRateLimits.set(userId, userLimit);
  return { allowed: true, remaining: STREAK_RATE_LIMIT_MAX_REQUESTS - userLimit.count, resetIn: STREAK_RATE_LIMIT_WINDOW_MS - (now - userLimit.windowStart) };
}

export function registerLoginStreakRoutes(app: Express): void {

  app.post('/api/login-streak', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      const rateCheck = checkStreakRateLimit(userId);
      if (!rateCheck.allowed) {
        console.log(`Rate limit exceeded for user ${userId}. Reset in ${rateCheck.resetIn}ms`);
        return res.status(429).json({ 
          message: "Too many requests. Please try again later.",
          retryAfter: Math.ceil(rateCheck.resetIn / 1000),
          remaining: 0
        });
      }
      
      const ipAddress = getClientIp(req);
      
      const result = await storage.updateLoginStreak(userId, ipAddress);
      
      res.json({
        ...result,
        rateLimit: {
          remaining: rateCheck.remaining,
          resetIn: rateCheck.resetIn
        }
      });
    } catch (error) {
      console.error("Error updating login streak:", error);
      res.status(500).json({ message: "Failed to update login streak" });
    }
  });

  app.get('/api/login-streak', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const streak = await storage.getOrCreateLoginStreak(userId);
      res.json(streak);
    } catch (error) {
      console.error("Error fetching login streak:", error);
      res.status(500).json({ message: "Failed to fetch login streak" });
    }
  });
}
