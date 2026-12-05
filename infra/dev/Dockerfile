# Debian, not Alpine: node_modules installed here must also work on the Fedora host
FROM node:26.13.1-trixie

ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable

USER node
WORKDIR /repo

# without pnpm in the image, every container start would download it again
COPY --chown=node:node package.json /tmp/corepack/package.json
RUN cd /tmp/corepack && corepack install
