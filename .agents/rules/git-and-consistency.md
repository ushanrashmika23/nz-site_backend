# Git & Project Consistency Rules

- Enforce `AGENTS.md` on every task in `nx-site_backend`.
- Never commit directly to `main`; work on feature branches (`feat/*`, `fix/*`, `chore/*`, `docs/*`, `refactor/*`) branched from `dev1` / `dev`.
- Run `npm run typecheck` and `npm run build` before committing.
- Update `PROJECT_LOG.md` whenever routes, controllers, services, Prisma models, or environment variables change.
- Never commit `.env`, `*.db`, `node_modules/`, `dist/`, or `generated/prisma/`.
