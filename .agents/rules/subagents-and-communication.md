# Subagent Delegation & Inter-Agent Communication Protocol

## 1. Available Project Subagents

Specialized subagent specifications live in `.agents/subagents/`:
- `api-engineer` — Express routes, controllers (including Prisma domain logic), Zod validation, middlewares (`src/routes/**`, `src/controllers/**`, `src/middlewares/**`)
- `data-storage-engineer` — Prisma schema/migrations, D1 REST utility, R2 S3 utility (`prisma/**`, `src/utils/**`, `src/config/prisma.ts`, `src/config/r2.ts`)
- `git-consistency-guardian` — Git branches, `PROJECT_LOG.md`, `.env.example`, `AGENTS.md`, `BRANCHING.md`
- `qa-verifier` — Read-only verification (`npm run typecheck`, `npm run build`, `npx prisma generate`)

## 2. Delegation Rules

1. **Single-Owner File Discipline:** Never assign two active subagents to edit the same file concurrently. Partition tasks by owned paths.
2. **Explicit Briefs:** Every subagent prompt MUST include:
   - Target branch (`dev1`, `dev`, or `feat/*`)
   - Exact files/directories in scope
   - Expected deliverables and verification commands
   - Requirement to report back in the structured handoff format

## 3. Inter-Agent Communication Rules

1. **Direct Handoffs (`send_message`):**
   - `data-storage-engineer` -> `api-engineer`: Notify immediately when a Prisma model or service signature changes.
   - `api-engineer` / `data-storage-engineer` -> `qa-verifier`: Request `typecheck` + `build` verification before committing.
   - `qa-verifier` -> Coordinator & `git-consistency-guardian`: Report `READY_TO_COMMIT` or `NEEDS_FIX` with exact command output.
2. **Escalation on Blockers:** If any subagent hits a missing credential, schema conflict, or failing build, it MUST stop editing and report the exact error to the Coordinator immediately—never bypass checks or guess unverified behavior.
3. **Consistency Sync:** Every completed feature/fix must trigger a `PROJECT_LOG.md` update before pushing to `origin`.
