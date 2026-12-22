# syntax=docker/dockerfile:1

FROM oven/bun:1.5 AS base

# Install dependencies (all, needed for build)
FROM base AS deps
WORKDIR /app
COPY bun.lock package.json ./
RUN --mount=type=cache,id=bun-deps,target=/root/.bun/install/cache \
  bun install --frozen-lockfile --ignore-scripts

# Install production dependencies only
FROM oven/bun:1.5-alpine AS prod-deps
WORKDIR /app
COPY bun.lock package.json ./
RUN --mount=type=cache,id=bun-prod-deps,target=/root/.bun/install/cache \
  bun install --frozen-lockfile --production --ignore-scripts && \
  rm -rf node_modules/typescript node_modules/@typescript node_modules/.bin/tsc

# Build the application
FROM deps AS build

COPY tsconfig.json react-router.config.ts vite.config.ts ./
COPY src ./src

# No CI: these checks gate the deploy itself. Lint runs in the pre-commit hook.
RUN bun run typecheck && bun test

COPY featurevisor ./featurevisor
COPY public ./public
COPY content ./content

ARG VITE_OP_CLIENT_ID
ARG VITE_OP_API_URL
ARG VITE_GLITCHTIP_DSN
ENV VITE_OP_CLIENT_ID=$VITE_OP_CLIENT_ID \
    VITE_OP_API_URL=$VITE_OP_API_URL \
    VITE_GLITCHTIP_DSN=$VITE_GLITCHTIP_DSN

RUN test -n "$VITE_OP_CLIENT_ID" && test -n "$VITE_OP_API_URL" && test -n "$VITE_GLITCHTIP_DSN" && \
  bun run build && bun run verify:bundle

# Production image
FROM node:26-alpine
RUN apk upgrade --no-cache && \
  rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /opt/yarn* \
    /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/yarn /usr/local/bin/yarnpkg /usr/local/bin/corepack

WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000

COPY --link --from=prod-deps /app/node_modules ./node_modules
COPY --link package.json ./
COPY --link --from=build /app/build ./build

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD wget -qO- "http://127.0.0.1:${PORT}/robots.txt" || exit 1

CMD ["node", "./node_modules/.bin/react-router-serve", "./build/server/index.js"]
