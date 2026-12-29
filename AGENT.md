# AGENT.md – Permanent Development Rules for Pocket Money

These rules are mandatory for all AI agents and developers working on the **Pocket Money** repository.

1. **Never change unrelated workflows.** Keep changes scoped to the requested module or feature.
2. **Preserve existing functionality.** Do not break working APIs, screens, or business logic.
3. **Inspect before editing.** Read relevant files, schemas, and routes before making modifications.
4. **Prefer read-only audits.** Audit the codebase and configuration in read-only mode before planning changes.
5. **Never modify database configuration without explicit approval.** Do not change MongoDB URI, database name, or production DB settings unprompted.
6. **Never delete or clear database data without explicit approval.** Never run drop, truncate, or reset scripts on live or existing data.
7. **No fake production data.** Never ship mock data, hardcoded metrics, or static lists as real production data.
8. **No hardcoded dashboard statistics.** All KPIs, counts, and chart series must come from backend APIs.
9. **All real application data must come from backend APIs.** Connect every view to the centralized Node.js/MongoDB backend.
10. **All buttons must work.** Every interactive control must perform its intended action or be clearly disabled with a valid reason.
11. **All forms must validate and submit correctly.** Enforce client-side and server-side validation.
12. **Maintain role-based access control.** Enforce `SUPER_ADMIN`, `MANAGER`, and `USER` permissions on every protected backend endpoint.
13. **Maintain exactly one common Manager.** Enforce the single-Manager rule at both database and backend service levels.
14. **Never implement category-wise Manager assignment.** Do not create category-wise/project-wise managers, round-robin assignment, or `managerCategoryAssignments`.
15. **Super Admin mobile app must remain separate.** `admin-mobile-app` is exclusively for `SUPER_ADMIN`.
16. **Manager and User must share one mobile application.** `common-mobile-app` serves both `MANAGER` and `USER` with backend-verified role routing.
17. **Both mobile apps must use React Native CLI, not Expo.** Do not introduce Expo dependencies or workflows.
18. **All financial operations must use an auditable transaction ledger.** Never mutate wallet balances directly without an immutable `walletTransactions` entry.
19. **Never mark a withdrawal Paid before confirming the transfer.** `Paid` requires manual transfer confirmation, payment method, and UTR/reference number.
20. **Test every implemented feature.** Write and run unit, integration, API, and security tests for new functionality.
21. **Document important changes.** Update `documentation/` and `CHANGELOG.md` when architecture, schemas, or APIs change.
22. **Do not overwrite unrelated files.** Respect existing modules and configurations.
23. **Keep secrets out of source control.** Never commit `.env` files, API keys, JWT secrets, or credentials.
24. **Do not deploy to production without approval.** Infrastructure scripts are templates; never deploy without explicit user authorization.
25. **Centralized real-time synchronization.** Persist changes to MongoDB first, emit role-scoped Socket.IO events (`project:*`, `reward:updated`, `lead:*`, `wallet:*`, `withdrawal:*`, `bank:verification-*`, `notification:created`), and keep React Query focus/reconnect refetch enabled across web (`refetchOnWindowFocus`, `refetchOnReconnect`) and mobile (`AppState` → `focusManager`).
26. **Complete CRUD & zero-categories parity.** Categories are removed from all web and mobile UIs (projects are the primary module); Rewards and Partners support full Edit and Active/Inactive status toggles in `admin-web`; User Profile supports backend-validated `POST /api/v1/auth/change-password` on both `user-web` and `common-mobile-app`.
27. **Three independent mobile design systems.** `admin-mobile-app` uses **Executive Pro** (`#111827` / `#2563EB` / `#F1F5F9`, `Manrope`), `common-mobile-app` Manager uses **Operations Pro** (`#9A3412` / `#EA580C` / `#FFF7ED`, `Inter`), and `common-mobile-app` User uses **Pocket Earn Navy/Gold** (`#062B50` / `#FFC900` / `#FFFFFF` / `#F5F7FA`, `Plus Jakarta Sans`), sharing centralized backend APIs with Categories removed.
28. **Premium User Website (`user-web`) design system.** Uses a crisp white `72px` sticky header with Forge Yellow (`#FFC900`) active pill, official Forge India Connect logo, `Ctrl+K` search, unread notifications, profile dropdown, `#062B50` Deep Navy wallet card & CTAs, `#F5F7FA` background, `Plus Jakarta Sans`, two-column light hero + dark navy wallet card, 4 pastel KPI cards with trend icons, and 65/35 Available Projects + Quick Actions + Refer More Earn More banner + Recent Referrals + Referral Performance layout.
29. **Three independent website design systems.** `admin-web` (**Executive Pro**: `#061830`, `#2563EB`, `#F4F7FB`, `Manrope`), `manager-web` (**Operations Pro**: `#5C1D0C`, `#EA580C`, `#FFF8F2`, `Inter`), and `user-web` (**Pocket Earn Navy/Gold**: `#FFFFFF` header, `#062B50` navy, `#FFC900` gold, `#F5F7FA` background, `Plus Jakarta Sans`) all share `72px` sticky headers with `Ctrl+K` search, unread notification badges, and role-specific profile dropdowns.
30. **Global website alignment & responsive containers.** All three websites standardize on `max-w-[1600px]` outer containers, balanced `lg:grid-cols-12` / `lg:grid-cols-2` layouts on detail/form/settings pages (no flush-left `max-w-xl`/`max-w-2xl` stranded cards), and `overflow-x-auto` table wrappers to prevent document-level horizontal overflow.
