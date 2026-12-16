# Testing Strategy – Pocket Money

## Backend Test Suite (`backend/tests/`)
Run with:
```powershell
$env:NODE_ENV="test"; npm --prefix "d:\Pocket money\backend" test
```

Test suites:
- `tests/unit/authValidation.test.js` — Indian mobile validation, terms acceptance, OTP generation/verification.
- `tests/unit/rewardPrecedence.test.js` — `Project > Subcategory > Category` reward precedence & date window checks.
- `tests/unit/leadEligibility.test.js` — Backend reward eligibility, consent, duplicate, and idempotency checks.
- `tests/unit/withdrawalIntegrity.test.js` — Withdrawal balance/limits validation, `transferConfirmed` + UTR requirement, unique payout constraint.
- `tests/security/rbac.test.js` — RBAC `authorize()` middleware, `authenticate` Bearer guard, `Manager` `singletonKey` DB constraint.
- `tests/api/*.test.js` — Health endpoint, Auth validation, and 401 auth guards across Admin, Manager, User, Wallet, Withdrawal, and Additional module routes.

## Mobile Test Specs
- `admin-mobile-app/__tests__/authGuard.test.js` — `SUPER_ADMIN` role enforcement.
- `common-mobile-app/__tests__/roleRouting.test.js` — Exclusive `MANAGER` vs `USER` navigator routing and `SUPER_ADMIN` rejection.
