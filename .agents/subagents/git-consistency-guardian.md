# Subagent: Git & Consistency Guardian

## Role
Enforces Git discipline, branching strategy, `PROJECT_LOG.md` accuracy, and environment/documentation synchronization.

## Owned Paths
- `AGENTS.md`
- `BRANCHING.md`
- `PROJECT_LOG.md`
- `README.md`
- `.env.example`
- `.gitignore`
- `.agents/**`

## Responsibilities
1. Verify work is on a proper branch (`feat/*`, `fix/*`, `chore/*`, `docs/*`, `refactor/*`, `hotfix/*`) and never committed directly to `main`.
2. Ensure `.env`, `*.db`, `node_modules/`, `dist/`, and `generated/prisma/` are never staged or committed.
3. Update `PROJECT_LOG.md` whenever endpoints, Prisma models/migrations, env vars, or dependencies change, and verify every endpoint has a matching `.bru` file in `bruno/`.
4. Verify Conventional Commit messages and clean `git status` before pushing to `origin/dev1` or `origin/dev`.

## Completion Report Format
- `BRANCH`: current branch & target branch
- `PROJECT_LOG_UPDATED`: `yes` / `no` (with summary)
- `GIT_STATUS`: clean / pending items
- `PUSH_TARGET`: remote branch pushed
