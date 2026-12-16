# System Architecture – Pocket Money

**Refer. Connect. Earn.**

## Applications
1. **Super Admin Website** (`admin-web/`) — React, Vite, Tailwind CSS, React Query, Axios, Lucide React
2. **Manager Website** (`manager-web/`) — React, Vite, Tailwind CSS, React Query, Axios, Lucide React
3. **User Website** (`user-web/`) — React, Vite, Tailwind CSS, React Query, Axios, Lucide React
4. **Super Admin Mobile App** (`admin-mobile-app/`) — React Native CLI (dedicated `SUPER_ADMIN` app)
5. **Common Manager + User Mobile App** (`common-mobile-app/`) — React Native CLI (single shared app with backend-verified role routing to `ManagerNavigator` or `UserNavigator`)
6. **Centralized Backend** (`backend/`) — Node.js, Express.js, MongoDB, Mongoose, REST API (`/api/v1`), Swagger (`/api/v1/docs`)

## Non-Negotiable Architectural Rules
- **Single Common Manager:** Enforced at DB level (`singletonKey: 'SINGLE_COMMON_MANAGER'` unique index on `manager`) and service level (`createSingleManager` rejects if count > 0).
- **Dynamic Rewards:** `Project > Subcategory > Category` precedence; immutable `rewardSnapshot` stored on every lead at submission time.
- **Exactly-Once Reward Credit:** Backend eligibility check (`validateLeadEligibilityForReward`) + atomic `rewardCredited: false -> true` guard + unique partial index on `walletTransactions`.
- **Manual Payouts:** Withdrawals reserve funds atomically; `Paid` requires `transferConfirmed: true` and UTR/reference; `PaymentRecord` enforces unique `withdrawalRequestId`.
