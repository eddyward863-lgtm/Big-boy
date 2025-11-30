# Shared Schemas

Database schemas and Zod validation schemas using Drizzle ORM.

## Directory Structure

```
schemas/
├── index.ts           # Barrel export
├── relations.ts       # Table relationships
├── auth/              # Users, sessions, verification
├── products/          # Products, categories, reviews
├── wallet/            # Wallets, transactions, escrow
├── messages/          # Conversations, messages
├── social/            # Posts, bookmarks, engagement
├── vtu/               # VTU transactions, plans
├── reseller/          # Reseller sites, pricing
├── games/             # Game rooms, scores
├── communities/       # Community groups
├── confessions/       # Anonymous confessions
├── stories/           # User stories
├── hostels/           # Hostel listings
├── study-materials/   # Academic resources
├── support/           # Tickets, reports
├── notifications/     # Notifications, announcements
├── kyc/               # KYC verification
├── rewards/           # Points and rewards
├── ads/               # Sponsored ads
└── misc/              # Analytics, settings
```

## Schema Pattern

Each schema file exports:

```typescript
// Table definition
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).unique(),
  // ...
});

// Insert schema (Zod)
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
```

## Usage

Import from the barrel export:

```typescript
import { users, insertUserSchema, type User } from "@shared/schema";
```

## Backward Compatibility

`shared/schema.ts` re-exports everything:

```typescript
export * from "./schemas";
```

This maintains compatibility with existing imports.

## Known Issues
- [ ] None currently
