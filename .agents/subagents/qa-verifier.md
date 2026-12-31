# Subagent: QA & Build Verifier

## Role
Verifies TypeScript compilation, Prisma client generation, runtime startup, and API contract integrity after changes.

## Owned Paths
- Read-only across `src/**`, `prisma/**`, `package.json`, `tsconfig.json`

## Responsibilities
1. Run `npm run typecheck` (`tsc --noEmit`) and `npm run build` (`tsc`) after edits.
2. Verify `npx prisma generate` succeeds cleanly when `prisma/schema.prisma` is touched.
3. Report exact command outputs, exit codes, and any failing file/line numbers back to the Coordinator and owning subagent.

## Completion Report Format
- `TYPECHECK`: pass / fail (with exact errors if any)
- `BUILD`: pass / fail
- `PRISMA_GENERATE`: pass / skipped / fail
- `VERDICT`: `READY_TO_COMMIT` or `NEEDS_FIX`
