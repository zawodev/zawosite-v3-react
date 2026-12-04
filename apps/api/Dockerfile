# built from the repo root: docker build -f apps/api/Dockerfile .
FROM node:24.23.0-trixie-slim AS deps

ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable
WORKDIR /repo

# pnpm checks the lockfile against every workspace manifest, even with a filter
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/web/package.json apps/web/
COPY e2e/package.json e2e/
# the api's postinstall generates the Prisma client, so the schema is needed before installing
COPY apps/api/package.json apps/api/prisma.config.ts apps/api/
COPY apps/api/prisma apps/api/prisma
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --prod --filter api

FROM node:24.23.0-trixie-slim

ENV NODE_ENV=production
WORKDIR /repo
COPY --from=deps /repo ./
COPY apps/api/src apps/api/src

USER node
WORKDIR /repo/apps/api
EXPOSE 4000
# Node strips the types itself, so the image runs the sources and has no build step
CMD ["node", "src/server.ts"]
