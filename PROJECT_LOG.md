# Project Consistency & Change Log

This file is the single source of truth for **nx-site_backend** architecture, schema, endpoints, environment contracts, and change history. All contributors and agents must update this log whenever any of these change.

## 1. Project Identity & Stack

| Property | Value |
| --- | --- |
| Package Name | `nx-site_backend` |
| GitHub Repository | `https://github.com/ushanrashmika23/nz-site_backend` |
| Runtime | Node.js (v24+) + TypeScript (CommonJS) |
| Web Framework | Express 5 (`src/app.ts`, `src/server.ts`) |
| ORM & Local DB | Prisma `7.10.1` + `@prisma/adapter-better-sqlite3` (`dev.db`) |
| Remote SQL DB | Cloudflare D1 via REST API (`src/utils/d1.ts`) |
| Object Storage | Cloudflare R2 via `@aws-sdk/client-s3` (`src/utils/r2.ts`) |
| Validation | Zod v4 |
| Branches | `main` (prod), `dev` (integration), `dev1` (active dev) |

## 2. Database Schema & Migrations

- **Schema:** [prisma/schema.prisma](./prisma/schema.prisma) (`provider = "sqlite"`)
- **Config:** [prisma7.config.ts](./prisma7.config.ts)
- **Models:**
  - `MediaAsset` — Tracks R2 objects (`id`, `key`, `fileName`, `contentType`, `size`, `url`, `createdAt`, `updatedAt`)
  - `ContactSubmission` — Stores contact/lead inquiries (`id`, `name`, `email`, `company`, `subject`, `message`, `status`, `createdAt`, `updatedAt`)
  - `ContactInquiry` — Stores project contact inquiries (`id`, `clientName`, `clientEmail`, `projectType`, `details`, `isReplied`, `repliedAt`, `createdAt`, `updatedAt`)
  - `User` — Stores `SUPER_ADMIN` and `ADMIN` accounts (`id`, `username`, `email`, `passwordHash`, `role`, `permissions`, `isActive`, `tokenVersion`, `lastLoginAt`, `createdAt`, `updatedAt`)
- **Migrations:**
  - `20261231102111_init` — Initial creation of `MediaAsset` and `ContactSubmission` tables.
  - `20270101172321_add_contact_inquiry` — Added `ContactInquiry` table.
  - `20270101173935_add_user_auth_rbac` — Added `User` table for JWT single-token auth and RBAC.

## 3. API Endpoint Registry (`/api/v1`)

| Method | Path | Controller | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/login` | `auth.controller#login` | Login with `username` or `email` + `password` (rotates `tokenVersion` for single-token login) |
| `POST` | `/api/v1/auth/logout` | `auth.controller#logout` | Revoke active JWT |
| `GET` | `/api/v1/auth/me` | `auth.controller#getMe` | Get authenticated user & permissions |
| `POST` | `/api/v1/users` | `user.controller#createUser` | Create `ADMIN` or `SUPER_ADMIN` (Super Admin only) |
| `GET` | `/api/v1/users` | `user.controller#listUsers` | List users (Super Admin only) |
| `GET` | `/api/v1/users/:id` | `user.controller#getUserById` | Get user by ID (Super Admin only) |
| `PATCH` | `/api/v1/users/:id/permissions` | `user.controller#updateUserPermissions` | Grant/update `ADMIN` permissions (Super Admin only) |
| `PATCH` | `/api/v1/users/:id/status` | `user.controller#updateUserStatus` | Activate/deactivate user (Super Admin only) |
| `DELETE` | `/api/v1/users/:id` | `user.controller#deleteUser` | Delete user (Super Admin only) |
| `GET` | `/api/v1/health` | `health.controller#getHealth` | Service health check |
| `GET` | `/api/v1/health/db` | `health.controller#getDatabaseHealth` | Prisma + Cloudflare D1 connectivity check |
| `GET` | `/api/v1/storage/assets` | `storage.controller#listAssets` | List latest 50 media assets |
| `POST` | `/api/v1/storage/presign` | `storage.controller#createPresignedUpload` | Generate R2 presigned PUT URL |
| `POST` | `/api/v1/storage/upload` | `storage.controller#uploadAsset` | Multipart upload to R2 + DB record |
| `DELETE` | `/api/v1/storage/assets/:id` | `storage.controller#deleteAsset` | Delete asset from R2 + DB |
| `POST` | `/api/v1/contacts` | `contact.controller#createContact` | Create contact submission |
| `GET` | `/api/v1/contacts` | `contact.controller#listContacts` | List latest 50 contact submissions |
| `GET` | `/api/v1/contacts/:id` | `contact.controller#getContactById` | Get contact submission by ID |
| `PATCH` | `/api/v1/contacts/:id/status` | `contact.controller#updateContactStatus` | Update status (`NEW`, `REVIEWED`, `ARCHIVED`) |
| `POST` | `/api/v1/inquiries` | `inquiry.controller#createInquiry` | Create a contact inquiry |
| `GET` | `/api/v1/inquiries` | `inquiry.controller#listInquiries` | List contact inquiries (optional `?isReplied=true\|false`) |
| `GET` | `/api/v1/inquiries/:id` | `inquiry.controller#getInquiryById` | Get contact inquiry by ID |
| `PATCH` | `/api/v1/inquiries/:id` | `inquiry.controller#updateInquiry` | Update inquiry fields & reply status/date |
| `DELETE` | `/api/v1/inquiries/:id` | `inquiry.controller#removeInquiry` | Delete contact inquiry by ID |

## 4. Environment Variable Contract

Defined in [src/config/env.ts](./src/config/env.ts) and documented in [.env.example](./.env.example):
- `NODE_ENV`, `PORT`, `CORS_ORIGIN`, `DATABASE_URL`
- `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, `D1_DATABASE_ID`
- `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`

## 5. Change Log

### 2027-01-01 — User Auth (JWT Single-Token) & RBAC
- Added `User` model (`SUPER_ADMIN` / `ADMIN` roles, JSON `permissions`, `tokenVersion` for single-token login) with migration `20270101173935_add_user_auth_rbac`.
- Added `src/config/permissions.ts`, `src/utils/jwt.ts`, `src/middlewares/auth.middleware.ts`, `src/controllers/auth.controller.ts`, `src/controllers/user.controller.ts`, `src/routes/auth.routes.ts`, and `src/routes/user.routes.ts`.
- Protected admin/management routes on `inquiries`, `contacts`, and `storage` with `authenticate` + `requirePermission`, keeping public submission endpoints (`POST /api/v1/inquiries`, `POST /api/v1/contacts`) open.
- Added Bruno `.bru` files under `bruno/auth/` and `bruno/users/` and integration tests in `test/auth-rbac.test.ts`.

### 2027-01-01 — Bruno Collection & Endpoint Rule
- Added `.agents/rules/bruno-api-docs.md` and updated `AGENTS.md`, `api-engineer.md`, and `git-consistency-guardian.md` to require a `.bru` file in `bruno/` for every API endpoint.
- Created `bruno/` collection (`bruno.json`, `environments/local.bru`, and 15 `.bru` files covering `health`, `storage`, `contacts`, and `inquiries`).

### 2027-01-01 — ContactInquiry Endpoint Tests
- Added end-to-end CRUD integration test suite in `test/contact-inquiry.test.ts` and saved results in `test/contact-inquiry-test-results.md` (`6/6` tests passing).
- Added `"test": "tsx --test test/*.test.ts"` script to `package.json`.

### 2027-01-01 — Merge Controllers & Services; Move D1/R2 to Utils
- Merged `contact.service.ts` and `inquiry.service.ts` directly into `src/controllers/contact.controller.ts` and `src/controllers/inquiry.controller.ts`.
- Moved Cloudflare D1 and R2 helpers from `src/services/` to `src/utils/d1.ts` and `src/utils/r2.ts`, and removed `src/services/`.

### 2027-01-01 — ContactInquiry Model & CRUD API
- Added `ContactInquiry` model (`clientName`, `clientEmail`, `projectType`, `details`, `isReplied`, `repliedAt`, `createdAt`, `updatedAt`) in `prisma/schema.prisma` with migration `20270101172321_add_contact_inquiry`.
- Added `src/services/inquiry.service.ts`, `src/controllers/inquiry.controller.ts`, and `src/routes/inquiry.routes.ts` mounted at `/api/v1/inquiries`.

### 2026-12-31 — Initial Backend Setup & Governance
- Initialized pure Node.js + Express + TypeScript backend in `nx-site_backend` (removed Cloudflare Workers bindings).
- Configured Prisma `7.10.1` with SQLite (`better-sqlite3`) and initial migration `20261231102111_init`.
- Added Cloudflare D1 REST HTTP service (`src/services/d1.service.ts`) and R2 S3 service (`src/services/r2.service.ts`).
- Organized endpoints into `src/controllers/`, `src/routes/`, `src/services/`, `src/middlewares/`, and `src/config/`.
- Added structured runtime logger (`src/config/logger.ts`), `AGENTS.md`, `.agents/rules/git-and-consistency.md`, `BRANCHING.md`, and `PROJECT_LOG.md`.
- Added subagent definitions (`.agents/subagents/api-engineer.md`, `data-storage-engineer.md`, `git-consistency-guardian.md`, `qa-verifier.md`) and inter-agent communication rules (`.agents/rules/subagents-and-communication.md`).
- Created public GitHub repository `ushanrashmika23/nz-site_backend` and pushed `main`, `dev`, and `dev1`.
