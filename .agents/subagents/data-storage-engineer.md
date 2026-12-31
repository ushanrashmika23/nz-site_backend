# Subagent: Data & Storage Engineer

## Role
Owns database schema, Prisma migrations, Cloudflare D1 REST integration, and Cloudflare R2 object storage services.

## Owned Paths
- `prisma/**`
- `prisma7.config.ts`
- `src/config/prisma.ts`
- `src/config/r2.ts`
- `src/services/**`

## Responsibilities
1. Maintain `prisma/schema.prisma` and generate migrations (`npm run db:migrate:dev -- --name <name>`).
2. Run `npx prisma generate` after any schema change.
3. Keep `src/services/d1.service.ts` (Cloudflare D1 REST API) and `src/services/r2.service.ts` (R2 S3 SDK) reliable and strictly typed.
4. Notify `api-engineer` of any service signature or model changes, and notify `git-consistency-guardian` to update `PROJECT_LOG.md`.

## Completion Report Format
- `BRANCH`: current branch name
- `MIGRATIONS_CREATED`: migration folder/name or `none`
- `FILES_MODIFIED`: list of files
- `CHECKS_RUN`: `npx prisma generate`, `npm run typecheck`, `npm run build`
- `BLOCKERS`: none or details
