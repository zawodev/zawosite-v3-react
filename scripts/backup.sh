#!/usr/bin/env bash
# dumps the Hub's database into backups/<kind> and keeps the newest few: 3 for `deploy`, 7 for `daily` (ADR-0011)
set -euo pipefail
cd "$(dirname "$0")/.."

case ${1:-} in
deploy) keep=3 ;;
daily) keep=7 ;;
*)
    echo "usage: scripts/backup.sh deploy|daily" >&2
    exit 2
    ;;
esac

dir=backups/$1
mkdir -p "$dir"
file=$dir/hub-$(date -u +%Y%m%dT%H%M%SZ).dump
# a failed dump must never pass for a good one, nor push a good one out of the rotation
trap 'rm -f "$file.partial"' EXIT
# custom format is compressed, and pg_restore can pick single tables out of it
docker compose exec -T postgres pg_dump --username=hub --dbname=hub --format=custom >"$file.partial"
mv "$file.partial" "$file"

ls -1t "$dir"/hub-*.dump | tail -n +$((keep + 1)) | xargs -r rm --
echo "$file"
