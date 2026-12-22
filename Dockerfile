# Multi-stage build for Fly.io. Node 22 is required (not just "latest LTS") --
# lib/db.ts uses the built-in node:sqlite module, added in Node 22.5.

# ---- deps: install once, cached separately from source changes ----
FROM node:22-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---- builder: full build, including the Next.js standalone server ----
FROM node:22-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Seeding/first boot writes here; building shouldn't require it to pre-exist,
# but keep the path consistent with runtime.
RUN npm run build

# ---- runner: the actual production image, as small as the build allows ----
FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN groupadd --system --gid 1001 nodejs \
    && useradd --system --uid 1001 --gid nodejs nextjs

COPY --from=builder /app/public ./public
# Next's standalone output already contains a minimal server.js + only the
# node_modules it actually needs at runtime.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# The SQLite file lives here -- fly.toml mounts a persistent volume at this
# exact path, so data survives deploys and restarts.
RUN mkdir -p /app/data && chown nextjs:nodejs /app/data

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV SQLITE_PATH=/app/data/yogyata.db

CMD ["node", "server.js"]
