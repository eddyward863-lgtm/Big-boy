# Server Routes

All API route handlers organized by domain.

## Directory Structure

```
routes/
├── admin/          # Admin dashboard and moderation
├── ads/            # Sponsored advertisements
├── auth/           # Authentication (login, register, sessions)
├── cart/           # Shopping cart operations
├── common/         # Shared utilities and middleware
├── communities/    # Community groups
├── confessions/    # Anonymous confessions
├── games/          # Multiplayer games (15+ types)
├── hostels/        # Hostel listings
├── kyc/            # Identity verification
├── messages/       # Real-time chat
├── misc/           # Referrals, login streaks
├── negotiations/   # Price negotiations
├── notifications/  # Push and in-app notifications
├── orders/         # Order management
├── pricing/        # Dynamic pricing
├── products/       # Marketplace products
├── reseller/       # VTU reseller program
├── settings/       # User settings
├── social/         # Social feed (The Plug)
├── squad/          # Payment webhooks
├── stories/        # User stories
├── study-materials/# Academic resources
├── system/         # Health checks
├── users/          # User profiles
├── vtu/            # VTU services (data, airtime, bills)
└── wallet/         # Wallet, payments, orders
```

## Route Pattern

Each route module follows this pattern:

```typescript
// routes/<domain>/index.ts
import { Router, type Express } from "express";

export function register<Domain>Routes(app: Express): void {
  // Route handlers
}
```

## Main Router

`routes.ts` in server root combines all routes:

```typescript
import { registerAuthRoutes } from "./routes/auth";
import { registerProductRoutes } from "./routes/products";
// ... etc

export function registerRoutes(app: Express): void {
  registerAuthRoutes(app);
  registerProductRoutes(app);
  // ... all modules
}
```

## API Prefix

All routes use `/api/` prefix by convention.

## Authentication

Routes use middleware from `auth.ts`:
- `isAuthenticated` - Requires login
- `requireAdmin` - Admin only
- `requireEmailVerified` - Email verified users

## Known Issues
- [ ] None currently
