# built from the repo root: docker build -f apps/api/Dockerfile .
FROM node:26.15.1-trixie-slim AS base

ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
# Node no longer ships corepack since 25; it still reads packageManager, so pnpm's version stays in one place
RUN npm install --global corepack@0.37.0 && corepack enable
WORKDIR /repo
# pnpm checks the lockfile against every workspace manifest, even with a filter
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/web/package.json apps/web/
COPY e2e/package.json e2e/
COPY apps/api/package.json apps/api/prisma.config.ts apps/api/
COPY apps/api/prisma apps/api/prisma

# the Prisma CLI is a dev dependency and generates the client here; its tree holds prereleases (ADR-0005)
FROM base AS generate
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --filter api

# the client lists the Prisma CLI as an optional peer, so only --no-optional keeps the CLI and its prereleases out;
# no scripts either, because the postinstall would call that CLI
FROM base AS prod-deps
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --prod --no-optional --ignore-scripts --filter api

# the one-shot migrate service: the Prisma CLI stays out of the api image, so migrations get an image of their own;
# the sources are here for the seed, which only the CI stack runs
FROM generate AS migrate
COPY apps/api/src apps/api/src
USER node
WORKDIR /repo/apps/api
CMD ["node_modules/.bin/prisma", "migrate", "deploy"]

FROM node:26.15.1-trixie-slim

ENV NODE_ENV=production
WORKDIR /repo
COPY --from=prod-deps /repo ./
COPY apps/api/src apps/api/src
COPY --from=generate /repo/apps/api/src/generated apps/api/src/generated

USER node
WORKDIR /repo/apps/api
EXPOSE 4000
# Node strips the types itself, so the image runs the sources and has no build step
CMD ["node", "src/server.ts"]
