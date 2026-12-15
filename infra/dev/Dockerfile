# Debian, not Alpine: node_modules installed here must also work on the Fedora host
FROM node:26.14.0-trixie

ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
# Node no longer ships corepack since 25; it still reads packageManager, so pnpm's version stays in one place
RUN npm install --global corepack@0.37.0 && corepack enable

USER node
WORKDIR /repo

# without pnpm in the image, every container start would download it again
COPY --chown=node:node package.json /tmp/corepack/package.json
RUN cd /tmp/corepack && corepack install
