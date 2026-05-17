#!/usr/bin/env bash
set -euo pipefail

echo "==> Resetting local Supabase database..."
pnpm db:reset

echo "Database reset complete."
