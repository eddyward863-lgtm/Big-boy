# Reseller Routes

Handles the VTU reseller program - site setup, pricing, withdrawals, and public storefronts.

## Files

| File | Purpose |
|------|---------|
| `index.ts` | Barrel export - combines all reseller routes |
| `setup.route.ts` | Reseller site creation and management |
| `stats.route.ts` | Stats, transactions, customers data |
| `pricing.route.ts` | Custom pricing management |
| `api-keys.route.ts` | API key generation and revocation |
| `withdrawals.route.ts` | Withdrawal requests and history |
| `store.route.ts` | Public store endpoints (no auth) |

## Endpoints Summary

### Reseller Management (Authenticated)
- `GET /api/reseller` - Get reseller site info
- `POST /api/reseller` - Create reseller site
- `PATCH /api/reseller` - Update site settings
- `GET /api/reseller/stats` - Get performance stats

### Pricing
- `GET /api/reseller/pricing` - Get custom pricing
- `POST /api/reseller/pricing` - Set custom pricing
- `DELETE /api/reseller/pricing/:id` - Remove pricing

### API Access
- `POST /api/reseller/api-keys` - Generate API keys
- `DELETE /api/reseller/api-keys` - Revoke API keys

### Withdrawals
- `POST /api/reseller/withdraw` - Request withdrawal
- `GET /api/reseller/withdrawals` - Withdrawal history

### Public Store (No Auth)
- `GET /api/store/:subdomain` - Get store config
- `GET /api/store/:subdomain/plans` - Get VTU plans
- `POST /api/store/:subdomain/purchase` - Make purchase

## Tier System
- **Starter** (₦5,000) - 5% margin
- **Business** (₦15,000) - 7% margin
- **Enterprise** (₦50,000) - 10% margin

## Known Issues
- [ ] None currently
