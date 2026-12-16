# Changelog – Pocket Money

## v1.0.0 (Initial Platform Build – Phases 1 to 10)
- **Phase 1:** Monorepo root structure, `AGENT.md`, `README.md`, `.gitignore`, `.editorconfig`, all 5 app scaffolds, centralized backend, `shared/`, `documentation/`, and `infrastructure/` templates.
- **Phase 2:** Backend foundation, MongoDB config, JWT + refresh token rotation, OTP service, RBAC middleware, `User`/`Admin`/`Manager` (single-manager DB constraint)/`AuditLog` models, Auth APIs, and Swagger.
- **Phase 3:** Categories, Subcategories, Partners, Projects, Custom Lead Forms, Dynamic Rewards (`Project > Subcategory > Category` + version history), Single-Manager management, User management, Admin Dashboard API, and `admin-web/`.
- **Phase 4:** Lead submission with global duplicate detection, immutable reward snapshots, backend eligibility & once-only reward credit, Manager common queue & verification APIs, and `manager-web/`.
- **Phase 5:** User dashboard, profile, bank/UPI details, wallet read APIs, and `user-web/` with `DynamicFormRenderer`.
- **Phase 6:** Withdrawal reservation, manual payout UTR confirmation, rejection/failure reversal, Admin wallet adjustments, financial reports, and withdrawal UIs in `user-web/` and `admin-web/`.
- **Phase 7:** Dedicated `admin-mobile-app/` (React Native CLI, `SUPER_ADMIN` only, Keychain storage, Drawer + Tab navigation).
- **Phase 8:** Shared `common-mobile-app/` (React Native CLI, backend-verified `MANAGER` vs `USER` role routing).
- **Phase 9:** Notifications, Support Tickets, Terms & Conditions, Audit Logs API, Platform Settings, and CSV lead export.
- **Phase 10:** Documentation updates, Docker/Nginx templates, and final backend QA test verification.
