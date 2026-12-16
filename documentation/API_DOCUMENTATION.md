# REST API Documentation – Pocket Money (`/api/v1`)

Interactive Swagger/OpenAPI UI is served at `GET /api/v1/docs` and health check at `GET /health`.

- **Auth:** `/api/v1/auth/*` (`register`, `verify-otp`, `login`, `refresh-token`, `logout`, `forgot-password`, `reset-password`)
- **Public Discovery:** `GET /api/v1/categories`, `GET /api/v1/subcategories`, `GET /api/v1/projects`, `GET /api/v1/projects/:id`, `GET /api/v1/projects/:id/reward`, `GET /api/v1/terms/active`
- **User:** `/api/v1/users/*`, `/api/v1/leads/*`, `/api/v1/wallet/*`, `/api/v1/wallet/withdrawals/*`, `/api/v1/support/*`, `/api/v1/notifications/*`
- **Single Common Manager:** `/api/v1/manager/*` (`dashboard`, `activity`, `leads`, `leads/:id`, `start-verification`, `approve`, `reject`, `mark-duplicate`, `request-information`)
- **Super Admin:** `/api/v1/admin/*` (`dashboard`, `categories`, `subcategories`, `projects`, `rewards`, `partners`, `manager`, `users`, `withdrawals`, `wallet/adjust`, `reports/financial`, `reports/leads-csv`, `support`, `terms`, `audit-logs`, `settings`)
