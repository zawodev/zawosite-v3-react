# built from the repo root: docker build -f apps/web/Dockerfile .
FROM node:26.15.1-trixie-slim AS build

ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 NEXT_TELEMETRY_DISABLED=1
# Node no longer ships corepack since 25; it still reads packageManager, so pnpm's version stays in one place
RUN npm install --global corepack@0.37.0 && corepack enable
WORKDIR /repo

# pnpm checks the lockfile against every workspace manifest, even with a filter
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/api/package.json apps/api/
COPY e2e/package.json e2e/
COPY apps/web/package.json apps/web/
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --filter web

COPY apps/web apps/web
RUN pnpm --filter web build

FROM node:26.15.1-trixie-slim

ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
WORKDIR /app
# standalone output leaves static assets and public/ to the caller
COPY --from=build --chown=node:node /repo/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/web/.next/static apps/web/.next/static
COPY --from=build --chown=node:node /repo/apps/web/public apps/web/public

USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
