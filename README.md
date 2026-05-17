# ClinicOS

Multi-tenant clinic management platform.

## Monorepo Structure

```
clinicos/
├── apps/
│   ├── web/          # Next.js 16 app (tenant routing, staff + patient portal)
│   └── ai-service/   # FastAPI (clinical note generation via Claude)
├── packages/
│   ├── database/     # Supabase migrations, seed, types
│   ├── shared/       # Shared constants (ROLES, VISIT_STATUSES)
│   ├── ui/           # Shared UI components (scaffold)
│   └── config/       # Shared config (scaffold)
├── infrastructure/
│   ├── docker/       # docker-compose, .env.example
│   └── scripts/      # setup.sh, reset-db.sh
└── .github/
    └── workflows/    # CI, deploy-web, deploy-ai
```

## Quick Start

```bash
# Install pnpm (if not already installed)
npm install -g pnpm

# Install all dependencies
pnpm install

# Start Supabase local stack + run migrations
bash infrastructure/scripts/setup.sh

# Start web app (http://localhost:3000)
pnpm dev

# Start AI service (http://localhost:8000)
pnpm ai:dev
```

## Environment Variables

Copy `infrastructure/docker/.env.example` and fill in your values.
For local development, copy to `apps/web/.env.local`.

## Database

Supabase migrations live in `packages/database/supabase/migrations/`.

```bash
pnpm db:start    # Start local Supabase
pnpm db:reset    # Reset and re-seed
pnpm db:migrate  # Push migrations to remote
```
