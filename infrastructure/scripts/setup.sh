#!/usr/bin/env bash
set -euo pipefail

echo "==> Installing pnpm dependencies..."
pnpm install

echo "==> Starting Supabase local stack..."
pnpm db:start

echo "==> Running migrations..."
pnpm db:migrate

echo ""
echo "Setup complete."
echo "Run 'pnpm dev' to start the web app."
echo "Run 'pnpm ai:dev' to start the AI service."
