# Debian, not Alpine: node_modules installed here must also work on the Fedora host
FROM node:24.23.0-trixie

ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable

USER node
WORKDIR /repo

# bakes the pnpm version pinned in package.json into the image
COPY --chown=node:node package.json /tmp/corepack/package.json
RUN cd /tmp/corepack && corepack install
