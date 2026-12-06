# Production Next.js image (API + site). Build from the repository root:
#   docker compose build
#   docker build -f apps/web/Dockerfile .
#
# Monorepo: root package-lock + workspaces (apps/web, apps/extension).

FROM node:20-bookworm-slim AS deps

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates openssl \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /repo

COPY package.json package-lock.json ./
COPY shared ./shared
COPY apps/web/package.json ./apps/web/
COPY apps/extension/package.json ./apps/extension/
COPY apps/web/prisma ./apps/web/prisma

RUN npm ci

FROM node:20-bookworm-slim AS builder

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates openssl \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /repo

COPY --from=deps /repo/node_modules ./node_modules
COPY --from=deps /repo/package.json ./package.json
COPY --from=deps /repo/package-lock.json ./package-lock.json
COPY --from=deps /repo/shared ./shared
COPY --from=deps /repo/apps/web/package.json ./apps/web/package.json
COPY --from=deps /repo/apps/web/prisma ./apps/web/prisma
COPY apps/web ./apps/web
COPY shared ./shared
COPY apps/extension/data/players.json ./apps/extension/data/players.json

WORKDIR /repo/apps/web

ENV NEXT_TELEMETRY_DISABLED=1
ENV DATABASE_URL=postgresql://hoverate:hoverate@postgres:5432/hoverate
ENV AUTH_TOKEN_TTL_DAYS=14
ENV AUTH_REQUIRED=true

RUN npx prisma generate
RUN npm run build

FROM node:20-bookworm-slim AS runner

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates openssl \
  && rm -rf /var/lib/apt/lists/* \
  && groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs nextjs

WORKDIR /repo

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=builder --chown=nextjs:nodejs /repo/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /repo/package.json ./package.json
COPY --from=builder --chown=nextjs:nodejs /repo/shared ./shared
COPY --from=builder --chown=nextjs:nodejs /repo/apps/web ./apps/web
COPY apps/web/docker-entrypoint.sh /repo/apps/web/docker-entrypoint.sh
RUN sed -i 's/\r$//' /repo/apps/web/docker-entrypoint.sh \
  && chmod 755 /repo/apps/web/docker-entrypoint.sh \
  && chown nextjs:nodejs /repo/apps/web/docker-entrypoint.sh

WORKDIR /repo/apps/web

USER nextjs

EXPOSE 3000

ENTRYPOINT ["/bin/sh", "./docker-entrypoint.sh"]