# Agent Rules — nx-site_backend

All AI agents and contributors working in this repository MUST follow these rules without exception.

## 1. Git & Branching Discipline

1. **Never commit directly to `main`.** `main` is strictly for production-ready releases.
2. **Active integration branches:** `dev` and `dev1` (use the active branch requested by the user, defaulting to `dev1` / `dev`).
3. **Feature / Fix branches:** Always branch off the active integration branch (`dev1` or `dev`) using:
   - `feat/<short-kebab-name>` — New endpoints, models, or services
   - `fix/<short-kebab-name>` — Bug fixes
   - `chore/<short-kebab-name>` — Dependencies, tooling, config, CI/CD
   - `refactor/<short-kebab-name>` — Code restructuring without behavior changes
   - `docs/<short-kebab-name>` — Documentation or log updates
   - `hotfix/<short-kebab-name>` — Urgent production fixes branched from `main`
4. **Conventional Commits:** Every commit message MUST follow `<type>: <imperative summary>` (e.g., `feat: add contact endpoint`, `fix: handle missing R2 key`, `chore: update dependencies`).
5. **Protected Secrets & Artifacts:** NEVER commit `.env`, `.env.*` (except `.env.example`), `*.db`, `*.sqlite*`, `node_modules/`, `dist/`, or `generated/prisma/`.
6. **Clean Working Tree:** Before finishing any task, verify `git status` is clean or only contains intentional, verified changes.

## 2. Pre-Commit Verification

Before committing any code change:
1. Run `npm run typecheck` (`tsc --noEmit`) — must pass with 0 errors.
2. Run `npm run build` (`tsc`) — must pass with 0 errors.
3. If `prisma/schema.prisma` changed, run `npx prisma generate` and create a migration (`npm run db:migrate:dev -- --name <name>`).

## 3. Project Consistency & Logging Rules

1. **Mandatory Consistency Log (`PROJECT_LOG.md`):** Whenever you add, modify, or remove:
   - API endpoints (`src/routes/`, `src/controllers/`)
   - Database models or migrations (`prisma/schema.prisma`, `prisma/migrations/`)
   - Environment variables (`src/config/env.ts`, `.env.example`)
   - Dependencies (`package.json`) or architectural patterns
   You MUST update [PROJECT_LOG.md](./PROJECT_LOG.md) in the same commit/PR so the project state remains auditable and consistent.
2. **Contract Sync:** Keep `src/config/env.ts`, `.env.example`, `README.md`, `PROJECT_LOG.md`, and the `bruno/` collection synchronized at all times.
3. **Bruno Endpoint Coverage:** Every API endpoint MUST have a matching `.bru` file in `bruno/` per [.agents/rules/bruno-api-docs.md](./.agents/rules/bruno-api-docs.md).
4. **Architecture Boundaries:**
   - Pure **Node.js + Express** only (no Cloudflare Workers runtime bindings).
   - Routes (`src/routes/`) only wire middleware + controller functions.
   - Controllers (`src/controllers/`) handle request parsing/validation (Zod), Prisma queries, and HTTP responses.
   - Utils (`src/utils/`) own shared Cloudflare D1 REST helpers (`d1.ts`) and R2 S3 helpers (`r2.ts`).
   - Config (`src/config/`) owns env validation, singletons (`prisma`, `r2`), and structured logging (`logger`).

## 4. Subagents & Inter-Agent Communication

When delegating work across multiple tasks or domains, follow [.agents/rules/subagents-and-communication.md](./.agents/rules/subagents-and-communication.md) and use the role specs in `.agents/subagents/`:
- `api-engineer` ([api-engineer.md](./.agents/subagents/api-engineer.md))
- `data-storage-engineer` ([data-storage-engineer.md](./.agents/subagents/data-storage-engineer.md))
- `git-consistency-guardian` ([git-consistency-guardian.md](./.agents/subagents/git-consistency-guardian.md))
- `qa-verifier` ([qa-verifier.md](./.agents/subagents/qa-verifier.md))

