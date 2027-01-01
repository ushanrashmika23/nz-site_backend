# nx-site-backend

Pure **Node.js** + **Express** + **TypeScript** backend for One Digital using **Prisma**, **Cloudflare D1** (via REST API + local SQLite via Prisma), and **Cloudflare R2** (via S3-compatible SDK).

## Folder Structure

```text
src/
├── config/          # Environment validation, Prisma client, R2 S3 client, logger
├── controllers/     # Request handlers & domain logic (health, storage, contacts, inquiries)
├── middlewares/     # Error handler, 404 handler, Multer file upload
├── routes/          # Express routers mounted under /api/v1
├── utils/           # Cloudflare D1 REST helper (d1.ts) & R2 S3 helper (r2.ts)
├── app.ts           # Express app setup
└── server.ts        # Node.js HTTP server & graceful shutdown
```

## Getting Started

1. **Configure `.env`**:
   Copy `.env.example` to `.env` and fill in your `CLOUDFLARE_*`, `D1_DATABASE_ID`, and `R2_*` credentials.

2. **Generate Prisma Client & run local migration**:
   ```bash
   npm run db:generate
   npm run db:migrate:dev -- --name init
   ```

3. **Run in development**:
   ```bash
   npm run dev
   ```

4. **Build & run in production**:
   ```bash
   npm run build
   npm start
   ```

## API Endpoints (`/api/v1`)

- `POST /api/v1/auth/login` — Login with `username` or `email` + `password` (single active JWT per user)
- `POST /api/v1/auth/logout` — Revoke current JWT
- `GET /api/v1/auth/me` — Current user profile & effective permissions
- `POST /api/v1/users` — Create `ADMIN` or `SUPER_ADMIN` (Super Admin only)
- `GET /api/v1/users` — List users (Super Admin only)
- `GET /api/v1/users/:id` — Get user by ID (Super Admin only)
- `PATCH /api/v1/users/:id/permissions` — Grant/update `ADMIN` permissions (Super Admin only)
- `PATCH /api/v1/users/:id/status` — Activate/deactivate user (Super Admin only)
- `DELETE /api/v1/users/:id` — Delete user (Super Admin only)
- `GET /api/v1/health` — Service health check
- `GET /api/v1/health/db` — Prisma + Cloudflare D1 connectivity check
- `GET /api/v1/storage/assets` — List uploaded media assets
- `POST /api/v1/storage/presign` — Generate a presigned R2 upload URL
- `POST /api/v1/storage/upload` — Upload a file directly to R2 (`multipart/form-data`, field `file`)
- `DELETE /api/v1/storage/assets/:id` — Delete asset from R2 and database
- `POST /api/v1/contacts` — Create a contact submission
- `GET /api/v1/contacts` — List contact submissions
- `GET /api/v1/contacts/:id` — Get a contact submission by ID
- `PATCH /api/v1/contacts/:id/status` — Update submission status (`NEW`, `REVIEWED`, `ARCHIVED`)
- `POST /api/v1/inquiries` — Create a contact inquiry
- `GET /api/v1/inquiries` — List contact inquiries (`?isReplied=true|false`)
- `GET /api/v1/inquiries/:id` — Get a contact inquiry by ID
- `PATCH /api/v1/inquiries/:id` — Update a contact inquiry (auto-manages `repliedAt` when `isReplied` changes)
- `DELETE /api/v1/inquiries/:id` — Delete a contact inquiry by ID

## Git Branching Strategy

See [BRANCHING.md](./BRANCHING.md) for branch naming, merge rules, and workflow conventions.
