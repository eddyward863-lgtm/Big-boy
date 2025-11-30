# EKSU Campus Marketplace - Project Structure

> **Total Codebase: ~96,593 lines of TypeScript/TSX code**
>
> - Server: 24,975 lines
> - Client: 66,998 lines
> - Shared: 4,620 lines

## Directory Structure Overview

```
eksu-marketplace/
├── client/                    # React Frontend (66,998 lines)
├── server/                    # Express Backend (24,975 lines)
├── shared/                    # Shared Types & Schemas (4,620 lines)
├── uploads/                   # User uploaded files
├── attached_assets/           # Static assets
├── scripts/                   # Utility scripts
├── drizzle.config.ts         # Database ORM config
├── package.json              # Dependencies
├── tsconfig.json             # TypeScript config
├── tailwind.config.ts        # Tailwind CSS config
├── vite.config.ts            # Vite bundler config
├── STRUCTURE.md              # This file
├── README.md                 # Project overview
├── replit.md                 # Replit-specific docs
└── STATUS.md                 # Current status
```

---

## Server Structure (`/server`)

The server follows a modular architecture with clear separation of concerns.

```
server/
├── config/                    # Configuration files
│   └── (database, auth, session configs)
│
├── integrations/              # Third-party API integrations
│   ├── cloudinary/           # Image upload & CDN
│   ├── inlomax/              # VTU/Bills API provider
│   └── squad/                # Payment gateway (Habari/GTBank)
│
├── routes/                    # API Route Handlers (26 modules)
│   ├── admin/                # Admin dashboard & moderation
│   ├── ads/                  # Sponsored ads management
│   ├── auth/                 # Login, register, sessions
│   ├── cart/                 # Shopping cart operations
│   ├── common/               # Shared utilities
│   ├── communities/          # Community groups
│   ├── confessions/          # Anonymous confessions
│   ├── games/                # Multiplayer games system
│   ├── hostels/              # Hostel listings
│   ├── kyc/                  # Identity verification
│   ├── messages/             # Real-time chat
│   ├── misc/                 # Referrals, login streaks
│   ├── negotiations/         # Price negotiations
│   ├── notifications/        # Push & in-app notifications
│   ├── orders/               # Order management
│   ├── pricing/              # Dynamic pricing
│   ├── products/             # Marketplace products
│   ├── reseller/             # VTU reseller program
│   ├── settings/             # User settings
│   ├── social/               # Social feed (The Plug)
│   ├── squad/                # Payment webhooks
│   ├── stories/              # User stories
│   ├── study-materials/      # Academic resources
│   ├── system/               # System health checks
│   ├── users/                # User profiles
│   ├── vtu/                  # VTU services (data, airtime, bills)
│   └── wallet/               # Wallet & transactions
│
├── services/                  # Business Logic Services
│   ├── email/                # Email sending (Resend, SMTP)
│   ├── notification/         # Push notifications
│   ├── payment/              # Payment processing
│   └── vtu/                  # VTU purchase logic
│
├── storage/                   # Database Access Layer
│   ├── interface.ts          # IStorage interface definition
│   ├── DatabaseStorage.ts    # Main database implementation
│   ├── admin/                # Admin data access
│   ├── auth/                 # User & session storage
│   ├── games/                # Game data storage
│   ├── messages/             # Message storage
│   ├── misc/                 # Misc data storage
│   ├── products/             # Product & category storage
│   ├── social/               # Posts, stories, confessions
│   ├── vtu/                  # VTU transactions storage
│   └── wallet/               # Wallet & transaction storage
│
├── app.ts                    # Express app configuration
├── auth.ts                   # Passport.js authentication
├── chatbot.ts                # AI chatbot (Groq-powered)
├── db.ts                     # Database connection
├── email-service.ts          # Email service wrapper
├── inlomax.ts                # VTU API client
├── scheduled-jobs.ts         # Cron jobs for scheduled tasks
├── squad.ts                  # Payment gateway client
├── websocket.ts              # WebSocket server
├── routes.ts                 # Main router (barrel export)
├── storage.ts                # Storage re-export
├── index-dev.ts              # Development entry point
└── index-prod.ts             # Production entry point
```

---

## Client Structure (`/client/src`)

The frontend uses React with a component-based architecture.

```
client/src/
├── components/               # Reusable UI Components
│   ├── features/            # Feature-specific components
│   │   ├── ChatBot/         # AI chatbot widget
│   │   ├── CartDrawer.tsx   # Shopping cart drawer
│   │   ├── ProductCard.tsx  # Product display card
│   │   ├── NotificationBell.tsx # Notification indicator
│   │   └── ...
│   ├── forms/               # Form components
│   │   ├── ApiTerminal.tsx  # API key generator
│   │   └── PricingCalculator.tsx
│   ├── games/               # Game components (15+ games)
│   ├── layout/              # Layout components
│   │   ├── Header.tsx       # Main navigation header
│   │   ├── BottomNav.tsx    # Mobile bottom navigation
│   │   └── BackToTop.tsx    # Scroll to top button
│   ├── modals/              # Modal dialogs
│   │   ├── Auth/            # Authentication modals
│   │   ├── SafetyShieldModal.tsx
│   │   └── WelcomeOnboarding.tsx
│   ├── shared/              # Shared utilities
│   │   ├── ThemeToggle.tsx  # Dark/light mode toggle
│   │   ├── ErrorBoundary.tsx
│   │   └── PullToRefresh.tsx
│   └── ui/                  # Shadcn/UI base components
│
├── pages/                    # Page Components (27+ pages)
│   ├── admin/               # Admin dashboard
│   │   ├── components/      # Admin-specific components
│   │   ├── hooks/           # Admin data hooks
│   │   ├── tabs/            # Tab panels
│   │   └── index.tsx        # Main admin page
│   ├── bookmarks/           # Saved posts/products
│   ├── checkout/            # Checkout flow
│   ├── communities/         # Community groups
│   ├── confessions/         # Anonymous confessions
│   ├── games/               # Game lobby
│   ├── home/                # Main marketplace
│   ├── hostels/             # Hostel finder
│   ├── kyc/                 # KYC verification wizard
│   ├── messages/            # Chat inbox
│   ├── my-ads/              # User's product listings
│   ├── product-detail/      # Product create/edit
│   ├── product-view/        # Product view page
│   ├── profile/             # User profiles
│   ├── referrals/           # Referral program
│   ├── reseller/            # VTU reseller dashboard
│   ├── secret-messages/     # Anonymous messages hub
│   ├── settings/            # User settings
│   ├── store/               # Reseller storefront
│   ├── stories/             # User stories
│   ├── study-materials/     # Academic resources
│   ├── support/             # Help & support tickets
│   ├── the-plug/            # Social feed
│   ├── vtu/                 # VTU services
│   ├── wallet/              # Wallet & transactions
│   └── [standalone pages]   # landing, legal, etc.
│
├── contexts/                 # React contexts
│   └── ThemeContext.tsx     # Theme management
│
├── hooks/                    # Custom React hooks
│   ├── useAuth.ts           # Authentication hook
│   ├── useCart.ts           # Shopping cart hook
│   ├── useGeolocation.ts    # Location services
│   └── use-toast.ts         # Toast notifications
│
├── lib/                      # Utility libraries
│   ├── queryClient.ts       # TanStack Query setup
│   ├── utils.ts             # General utilities
│   └── authUtils.ts         # Auth helpers
│
├── App.tsx                   # Root component & routing
├── main.tsx                  # Entry point
└── index.css                 # Global styles & themes
```

---

## Shared Structure (`/shared`)

Shared types, schemas, and utilities used by both frontend and backend.

```
shared/
├── schemas/                  # Database Schemas (Drizzle ORM)
│   ├── auth/                # User & session schemas
│   ├── products/            # Product, category, review schemas
│   ├── wallet/              # Wallet, transaction schemas
│   ├── messages/            # Message, conversation schemas
│   ├── social/              # Posts, bookmarks schemas
│   ├── vtu/                 # VTU transaction schemas
│   ├── reseller/            # Reseller program schemas
│   ├── games/               # Game room, score schemas
│   ├── communities/         # Community schemas
│   ├── confessions/         # Confession schemas
│   ├── stories/             # Story schemas
│   ├── hostels/             # Hostel listing schemas
│   ├── study-materials/     # Study material schemas
│   ├── support/             # Ticket, report schemas
│   ├── notifications/       # Notification schemas
│   ├── kyc/                 # KYC verification schemas
│   ├── rewards/             # Rewards/points schemas
│   ├── ads/                 # Sponsored ad schemas
│   ├── misc/                # Analytics, settings schemas
│   ├── relations.ts         # Table relationships
│   └── index.ts             # Barrel export
│
├── schema.ts                # Main re-export (backward compat)
└── pricing.ts               # Pricing utilities
```

---

## Page Component Structure Pattern

Each modular page follows this consistent structure:

```
pages/<page-name>/
├── index.tsx                # Main page component
├── components/              # Page-specific components
│   ├── index.ts            # Component exports
│   └── *.tsx               # Individual components
├── hooks/                   # Page-specific hooks
│   ├── index.ts            # Hook exports
│   └── use*.ts             # Custom hooks
├── tabs/                    # Tab components (if applicable)
├── types.ts                 # TypeScript types
├── constants.ts             # Constants & config
└── utils.ts                 # Utility functions
```

---

## Route Module Pattern

Each server route module follows this pattern:

```
routes/<module>/
├── index.ts                 # Route handlers & exports
├── *.route.ts              # Individual route files (if split)
└── README.md               # Module documentation (optional)
```

---

## Key Files Reference

| File | Purpose |
|------|---------|
| `server/routes.ts` | Main router - combines all route modules |
| `server/storage.ts` | Re-exports DatabaseStorage |
| `shared/schema.ts` | Re-exports all schemas |
| `client/src/App.tsx` | Main React component with routing |
| `vite.config.ts` | Frontend build configuration |
| `drizzle.config.ts` | Database ORM configuration |

---

## Adding New Features

### Adding a New API Route

1. Create `server/routes/<feature>/index.ts`
2. Add route handlers using Express Router
3. Import and use in `server/routes.ts`

### Adding a New Page

1. Create `client/src/pages/<feature>/` directory
2. Add `index.tsx` with main component
3. Create `components/` and `hooks/` subdirectories
4. Register route in `client/src/App.tsx`

### Adding a New Schema

1. Create schema file in `shared/schemas/<domain>/`
2. Export from domain's `index.ts`
3. Schema auto-exports via `shared/schema.ts`

---

## Best Practices

1. **Single Responsibility**: Each file should do ONE thing
2. **Barrel Exports**: Use `index.ts` for clean imports
3. **Modular Pages**: Keep page components under 800 lines
4. **Shared Types**: Define types in `shared/` for reuse
5. **Hooks Pattern**: Extract data fetching to custom hooks
6. **Component Splits**: Break large components into smaller ones

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, Shadcn/UI |
| State | TanStack Query, React Context |
| Routing | Wouter |
| Backend | Express.js, TypeScript |
| Database | PostgreSQL, Drizzle ORM |
| Auth | Passport.js, Sessions |
| Real-time | WebSocket |
| Payments | Squad (Habari/GTBank) |
| VTU | Inlomax API |
| AI | Groq (llama-3.3-70b) |
| Email | Resend, SMTP fallback |

---

*Last updated: November 2025*
