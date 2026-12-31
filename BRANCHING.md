# Git & Branching Strategy

This repository follows a structured **Gitflow-lite** workflow aligned with `nz-site`:

## Long-Lived Branches

- **`main`**: Production-ready code only. Never commit directly to `main`. Only receives tested merges from `dev` / `dev1` or `hotfix/*` branches.
- **`dev` / `dev1`**: Active integration branches. All feature and fix branches are created from `dev1` (or `dev`) and merged back in after verification.

## Short-Lived Working Branches

Always branch off `dev1` (or `dev`) using `<type>/<short-kebab-description>`:

- `feat/<name>` — New API endpoints, models, or services (e.g. `feat/contact-submissions-api`)
- `fix/<name>` — Bug fixes (e.g. `fix/r2-presign-expiry`)
- `chore/<name>` — Tooling, dependencies, CI/CD, config updates (e.g. `chore/add-github-actions`)
- `refactor/<name>` — Code restructuring without behavior changes
- `docs/<name>` — Documentation and `PROJECT_LOG.md` updates
- `hotfix/<name>` — Urgent production fixes branched from `main` (merged back into both `main` and `dev` / `dev1`)

## Commit Convention

Use clear, imperative [Conventional Commits](https://www.conventionalcommits.org/):
- `feat: add contact submission endpoint`
- `fix: handle missing R2 public URL`
- `chore: initialize Node.js backend with Express, Prisma, D1, and R2`
- `docs: update PROJECT_LOG.md with new endpoint`
