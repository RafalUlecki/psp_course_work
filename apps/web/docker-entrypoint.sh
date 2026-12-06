#!/bin/sh
set -eu

WEB_ROOT="/repo/apps/web"
BIN="/repo/node_modules/.bin"

if [ -z "${DATABASE_URL:-}" ]; then
  echo "DATABASE_URL is not set" >&2
  exit 1
fi

cd "${WEB_ROOT}"

echo "Applying Prisma migrations..."
attempt=1
max_attempts=30
until "${BIN}/prisma" migrate deploy; do
  if [ "${attempt}" -ge "${max_attempts}" ]; then
    echo "prisma migrate deploy failed after ${attempt} attempts" >&2
    exit 1
  fi
  echo "Database not ready, retrying in 2s (${attempt}/${max_attempts})..."
  attempt=$((attempt + 1))
  sleep 2
done

echo "Seeding demo data (idempotent)..."
"${BIN}/tsx" prisma/seedDemo.ts

echo "Starting Next.js on ${HOSTNAME:-0.0.0.0}:${PORT:-3000}..."
exec "${BIN}/next" start --hostname "${HOSTNAME:-0.0.0.0}" --port "${PORT:-3000}"