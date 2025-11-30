# Server Storage

Database access layer using the Repository pattern.

## Directory Structure

```
storage/
├── index.ts           # Main export (storage instance)
├── interface.ts       # IStorage interface definition
├── DatabaseStorage.ts # PostgreSQL implementation
├── utils.ts           # Shared utilities
├── admin/             # Admin data access
├── auth/              # Users, sessions
├── games/             # Game rooms, scores
├── messages/          # Conversations, messages
├── misc/              # Analytics, settings
├── products/          # Products, categories, reviews
├── social/            # Posts, stories, confessions
├── vtu/               # VTU transactions, plans
└── wallet/            # Wallets, transactions
```

## Storage Interface

`interface.ts` defines `IStorage` with all CRUD methods:

```typescript
export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  createUser(data: InsertUser): Promise<User>;
  
  // Products
  getProducts(filters: ProductFilters): Promise<Product[]>;
  createProduct(data: InsertProduct): Promise<Product>;
  
  // ... 100+ methods
}
```

## Database Implementation

`DatabaseStorage.ts` implements `IStorage` using Drizzle ORM:

```typescript
export class DatabaseStorage implements IStorage {
  async getUser(id: number) {
    return db.query.users.findFirst({
      where: eq(users.id, id)
    });
  }
}
```

## Usage

Import the singleton storage instance:

```typescript
import { storage } from "./storage";

const user = await storage.getUser(userId);
```

## Domain-Specific Storage

Each domain has focused storage files:
- `auth/users.storage.ts` - User CRUD
- `products/products.storage.ts` - Product operations
- `wallet/wallet.storage.ts` - Wallet transactions
- etc.

## Known Issues
- [ ] None currently
