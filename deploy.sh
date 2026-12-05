#!/usr/bin/env bash
# deploys one version of the Hub: dumps the database, pulls the images and starts them (ADR-0011)
set -euo pipefail
cd "$(dirname "$0")"

usage() {
    echo "usage: ./deploy.sh <version>, e.g. 3.0.9, v3.0.9 or sha-1a2b3c4" >&2
    exit 2
}
[[ $# -eq 1 ]] || usage
version=${1#v}
# anything Docker accepts as an image tag
[[ $version =~ ^[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$ ]] || usage
[[ -f .env ]] || {
    echo ".env is missing: copy .env.example to .env and fill it in" >&2
    exit 1
}

# the shell's value wins over .env, so the new version is used before .env records it
export HUB_VERSION=$version

# captured first: under pipefail, grep -q quitting early could fail the pipeline and skip the dump
running=$(docker compose ps --status running --services)
if grep -qx postgres <<<"$running"; then
    scripts/backup.sh deploy
fi

# a version's images never change, so ones already here (built in CI, or deployed before) are not pulled again
docker compose pull --policy missing
docker compose up --detach --no-build --wait --remove-orphans

if grep -q '^HUB_VERSION=' .env; then
    sed -i "s/^HUB_VERSION=.*/HUB_VERSION=$version/" .env
else
    echo "HUB_VERSION=$version" >>.env
fi
echo "deployed $version"
