# EKSU Campus Marketplace - Project Structure Guide

## Overview

This document defines the folder structure and organization rules for the EKSU Campus Marketplace codebase. Following these guidelines ensures consistency, maintainability, and easy navigation for all developers.

## Core Principles

1. **Single Responsibility**: Each file should do ONE thing and do it well
2. **Maximum 400 lines**: No file should exceed 400 lines (except auto-generated)
3. **Barrel Exports**: Every folder with multiple files needs an `index.ts` barrel export
4. **Domain-Based Organization**: Group files by feature/domain, not by type
5. **README in Every Folder**: Each folder should have a README.md explaining its purpose

---

## Folder Structure

```
├── client/                          # Frontend React application
│   └── src/
│       ├── components/              # Reusable UI components
│       │   ├── layout/              # Layout components (Header, BottomNav, etc.)
│       │   ├── features/            # Feature-specific components
│       │   ├── modals/              # Modal dialogs and overlays
│       │   ├── forms/               # Reusable form components
│       │   ├── shared/              # Cross-cutting shared components
│       │   ├── games/               # Game-specific components
│       │   └── ui/                  # Shadcn UI primitives (DO NOT MODIFY)
│       ├── pages/                   # Page components
│       │   └── [page-name]/         # Each large page gets its own folder
│       │       ├── index.tsx        # Main page wrapper
│       │       ├── components/      # Page-specific components
│       │       ├── hooks/           # Page-specific hooks
│       │       ├── tabs/            # Tab components (if applicable)
│       │       └── types.ts         # Page-specific types
│       ├── hooks/                   # Global custom hooks
│       ├── contexts/                # React contexts
│       ├── lib/                     # Utility functions and configurations
│       ├── App.tsx                  # Root component with routing
│       ├── main.tsx                 # Entry point
│       └── index.css                # Global styles
│
├── server/                          # Backend Express application
│   ├── routes/                      # API route handlers
│   │   ├── index.ts                 # Combines all routes, exports main router
│   │   └── [domain]/                # Domain-specific routes
│   │       ├── index.ts             # Combines domain routes
│   │       ├── [action].route.ts    # Individual route handlers
│   │       └── README.md            # Route documentation
│   ├── storage/                     # Database access layer
│   │   ├── index.ts                 # Exports IStorage interface and DatabaseStorage
│   │   ├── interface.ts             # IStorage interface definition
│   │   ├── DatabaseStorage.ts       # Main storage class (being split)
│   │   └── [domain]/                # Domain-specific storage modules
│   │       ├── index.ts             # Barrel export
│   │       └── [entity].storage.ts  # Entity-specific storage methods
│   ├── services/                    # Business logic services
│   │   └── [service-name]/          # Service-specific folder
│   │       ├── index.ts             # Barrel export
│   │       └── [name].service.ts    # Service implementation
│   ├── integrations/                # Third-party API integrations
│   │   └── [provider]/              # Provider-specific folder
│   │       ├── index.ts             # Barrel export
│   │       ├── api.ts               # API wrapper
│   │       └── types.ts             # Provider-specific types
│   ├── config/                      # Configuration modules
│   ├── app.ts                       # Express app setup
│   ├── auth.ts                      # Authentication middleware
│   ├── db.ts                        # Database connection
│   └── websocket.ts                 # WebSocket server
│
├── shared/                          # Shared code between client and server
│   ├── schemas/                     # Database schemas (Drizzle ORM)
│   │   ├── index.ts                 # Barrel export for all schemas
│   │   └── [domain]/                # Domain-specific schemas
│   │       ├── index.ts             # Barrel export
│   │       └── [entity].schema.ts   # Entity schema definition
│   └── schema.ts                    # Re-exports from schemas/ (backward compatibility)
│
└── attached_assets/                 # User-uploaded assets (DO NOT MODIFY)
```

---

## Naming Conventions

### Files
- **Components**: `PascalCase.tsx` (e.g., `ProfileHeader.tsx`)
- **Hooks**: `camelCase.ts` with `use` prefix (e.g., `useVtuPlans.ts`)
- **Routes**: `kebab-case.route.ts` (e.g., `purchase-data.route.ts`)
- **Storage**: `kebab-case.storage.ts` (e.g., `users.storage.ts`)
- **Schemas**: `kebab-case.schema.ts` (e.g., `transactions.schema.ts`)
- **Services**: `kebab-case.service.ts` (e.g., `purchase.service.ts`)
- **Types**: `types.ts` (single file per folder)
- **Utilities**: `camelCase.ts` (e.g., `utils.ts`)
- **Constants**: `constants.ts` (single file per folder)

### Folders
- Always `kebab-case` for domain folders (e.g., `study-materials/`)
- Use singular form for entity names (e.g., `user/` not `users/`)

### Index Files
- Use `index.ts` or `index.tsx` as barrel export files
- Never put business logic in index files
- Only re-export from other files

---

## Domain Organization

### Backend Domains
| Domain | Description | Routes | Storage | Schemas |
|--------|-------------|--------|---------|---------|
| `auth` | Authentication & sessions | login, register, logout, session, email-verification | users, sessions | users, sessions, email-verification |
| `products` | Marketplace listings | CRUD, search, categories, reviews | products, categories, reviews, wishlist | products, categories, reviews |
| `vtu` | Virtual top-up services | plans, purchase, transactions, schedules, beneficiaries, gift-data, bulk | transactions, plans, schedules, beneficiaries, gift-data | transactions, plans, schedules, beneficiaries, gift-data |
| `reseller` | Reseller program | setup, pricing, customers, transactions, stats, api-keys | sites, pricing, customers, transactions | sites, pricing, customers, transactions |
| `wallet` | Financial transactions | balance, deposit, withdraw, transfer, transactions, escrow | wallets, transactions, escrow | wallets, transactions, escrow |
| `messages` | Chat system | conversations, send, read, unread-count | conversations, messages | conversations, messages |
| `social` | Social features | posts, comments, likes, confessions, stories, communities, bookmarks | posts, comments, confessions, stories, communities | posts, comments, confessions, stories, communities |
| `admin` | Admin panel | dashboard, users, products, reports, announcements, settings | reports, announcements | announcements |
| `misc` | Miscellaneous | notifications, referrals, games, support, hostels, study-materials, secret-messages | various | various |

### Frontend Pages
| Page | Folder Structure |
|------|------------------|
| VTU | `pages/vtu/` with components/, hooks/, tabs/ |
| Messages | `pages/messages/` with components/, hooks/ |
| Profile | `pages/profile/` with components/, tabs/ |
| Admin | `pages/admin/` with components/, tabs/ |
| Reseller | `pages/reseller/` with components/, hooks/ |
| Games | `pages/games/` with components/ |
| Settings | `pages/settings/` with components/, tabs/ |
| The Plug | `pages/the-plug/` with components/ |
| Communities | `pages/communities/` with components/ |
| Hostels | `pages/hostels/` with components/ |
| Support | `pages/support/` with components/ |
| Study Materials | `pages/study-materials/` with components/ |
| Stories | `pages/stories/` with components/ |
| Confessions | `pages/confessions/` with components/ |

---

## File Templates

### Route File Template
```typescript
// server/routes/[domain]/[action].route.ts
import type { Express } from "express";
import { storage } from "../../storage";
import { isAuthenticated } from "../../auth";

export function register[Action]Routes(app: Express): void {
  app.get("/api/[domain]/[action]", isAuthenticated, async (req, res) => {
    // Route implementation
  });
}
```

### Storage Module Template
```typescript
// server/storage/[domain]/[entity].storage.ts
import { db } from "../../db";
import { [entity] } from "../../../shared/schema";
import type { [Entity], Insert[Entity] } from "../../../shared/schema";

export class [Entity]Storage {
  async get(id: string): Promise<[Entity] | null> {
    // Implementation
  }

  async create(data: Insert[Entity]): Promise<[Entity]> {
    // Implementation
  }

  // More methods...
}
```

### Component File Template
```typescript
// client/src/pages/[page]/components/[Component].tsx
import { FC } from "react";

interface [Component]Props {
  // Props definition
}

export const [Component]: FC<[Component]Props> = ({ ...props }) => {
  return (
    // JSX
  );
};
```

### Hook File Template
```typescript
// client/src/pages/[page]/hooks/use[Feature].ts
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";

export function use[Feature]() {
  // Hook implementation
  return {
    // Returned values
  };
}
```

---

## Import Rules

### Server Imports
```typescript
// Relative imports for same domain
import { something } from "./other-file";

// Domain imports via barrel
import { storage } from "../storage";
import { isAuthenticated } from "../auth";

// Schema imports
import { users, type User } from "../../shared/schema";
```

### Client Imports
```typescript
// Path aliases (configured in vite.config.ts)
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import type { User } from "@shared/schema";

// Relative imports for same page
import { ProfileHeader } from "./components/ProfileHeader";
import { useProfileData } from "./hooks/useProfileData";
```

---

## Rules for Future Development

### DO:
- Create a new folder when a page exceeds 400 lines
- Extract reusable components to `components/features/` or `components/shared/`
- Use barrel exports (index.ts) for clean imports
- Add data-testid to interactive elements
- Keep route handlers thin, put logic in storage/services
- Document new folders with README.md

### DON'T:
- Modify files in `components/ui/` (Shadcn components)
- Create files over 400 lines
- Put business logic in index.ts files
- Mix domain concerns (e.g., VTU logic in wallet routes)
- Import using file extensions (.ts, .tsx)
- Create circular dependencies between domains

### When Adding New Features:
1. Define schema in `shared/schemas/[domain]/`
2. Add storage methods in `server/storage/[domain]/`
3. Create routes in `server/routes/[domain]/`
4. Build UI components in `client/src/pages/[page]/`
5. Update this document if adding new domains

---

## Migration Guide

When splitting a large file:

1. **Identify domains/responsibilities** in the file
2. **Create folder structure** with proper naming
3. **Extract code** to individual files (100-400 lines each)
4. **Create barrel export** (index.ts) that re-exports everything
5. **Update imports** in all consuming files
6. **Test thoroughly** before deleting original
7. **Add README.md** documenting the folder

---

## Tech Stack Reference

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite |
| Routing | Wouter |
| State | TanStack Query v5 |
| Styling | Tailwind CSS, Shadcn UI |
| Backend | Express.js, TypeScript |
| Database | PostgreSQL, Drizzle ORM |
| Auth | Passport.js, express-session |
| Real-time | WebSocket (ws) |
| Payments | Squad/Habari API |
| VTU | Inlomax API |
| Email | Resend API |
| AI | Groq API |

---

## Environment Variables

See `.env.example` for required environment variables. Key categories:
- Database: `DATABASE_URL`
- Auth: Session secrets
- APIs: GROQ_API_KEY, SQUAD keys, INLOMAX keys
- Email: RESEND_API_KEY

---

*Last updated: November 2025*
