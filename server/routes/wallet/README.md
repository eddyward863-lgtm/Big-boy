# Wallet Routes

Handles all wallet, payment, order, and negotiation functionality.

## Files

| File | Purpose |
|------|---------|
| `index.ts` | Barrel export - combines all wallet routes |
| `balance.route.ts` | Wallet balance and transaction history |
| `deposit.route.ts` | Deposit and Squad payment initialization |
| `withdraw.route.ts` | Withdrawals with PIN validation |
| `squad-webhook.route.ts` | Squad webhooks and bank operations |
| `orders.route.ts` | Order creation and status management |
| `negotiations.route.ts` | Price negotiation system |

## Endpoints Summary

### Wallet
- `GET /api/wallet` - Get wallet balance
- `GET /api/wallet/transactions` - Transaction history
- `POST /api/wallet/deposit` - Initiate deposit
- `POST /api/wallet/withdraw` - Request withdrawal

### Squad Payments
- `POST /api/squad/initialize` - Initialize payment
- `GET /api/squad/verify/:reference` - Verify payment
- `POST /api/squad/webhook` - Payment webhook
- `GET /api/squad/banks` - Bank list

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/buyer` - Buyer's orders
- `GET /api/orders/seller` - Seller's orders
- `PUT /api/orders/:id/status` - Update status

### Negotiations
- `POST /api/negotiations` - Create offer
- `POST /api/negotiations/:id/accept` - Accept offer
- `POST /api/negotiations/:id/counter` - Counter offer

## Known Issues
- [ ] None currently
