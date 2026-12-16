# Pocket Money

**Refer. Connect. Earn.**

Pocket Money is a scalable, secure referral and lead-reward platform where registered users refer genuine potential customers to dynamic business categories and projects, a single common Manager verifies all submitted leads, and the centralized backend validates eligibility and credits wallet rewards.

## Architecture Overview

| Application | Directory | Technology |
|---|---|---|
| Super Admin Website | `admin-web/` | React, Vite, Tailwind CSS, React Query, Axios |
| Manager Website | `manager-web/` | React, Vite, Tailwind CSS, React Query, Axios |
| User Website | `user-web/` | React, Vite, Tailwind CSS, React Query, Axios |
| Super Admin Mobile App | `admin-mobile-app/` | React Native CLI (Separate App) |
| Common Manager + User Mobile App | `common-mobile-app/` | React Native CLI (Shared Role-Routed App) |
| Centralized Backend | `backend/` | Node.js, Express.js, MongoDB, Mongoose, Swagger |
| Shared Contracts | `shared/` | Shared constants, types, validation, API contracts |
| Documentation | `documentation/` | PRD, architecture, schema, API, security docs |
| Infrastructure | `infrastructure/` | Nginx, AWS, Docker, deployment templates |

## Core Business Rules

- **One Common Manager:** Exactly one Manager account verifies leads across all categories and projects.
- **Dynamic Rewards:** Super Admin configures rewards at Category, Subcategory, Project, or Campaign level (`Project > Subcategory > Category`). Every lead stores an immutable reward snapshot.
- **Verified Leads:** Rewards are credited only after Manager approval and backend eligibility/duplicate checks.
- **Manual Payouts:** Super Admin processes withdrawals manually via bank transfer or UPI and marks `Paid` only after confirming the transfer with UTR/reference.
- **Real Data Only:** All production data comes from backend APIs and MongoDB.

## Getting Started (Phase 1 Setup)

1. Copy `.env.example` to `.env` in each application directory and configure values.
2. Install dependencies inside each independent application (`backend/`, `admin-web/`, `manager-web/`, `user-web/`, `admin-mobile-app/`, `common-mobile-app/`).
3. See [AGENT.md](./AGENT.md) and [documentation/](./documentation/) for development rules and architecture details.
