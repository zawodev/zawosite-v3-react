#!/usr/bin/env bash
# copies the v2 Unity Games into folders ready for the publisher: only the Game Build each index.html loads,
# with the canvas filling its frame instead of sitting at 784x441 above Unity's footer
#
#   prototype/v2-games-import/prepare.sh <zawosite-v2-vue>/frontend/public/games <out-dir>
#
# the v2 folders keep older builds next to the current one (full-life v4, the-last-raccoon v0.1 and v0.2) and
# Unity's own .br/.gz files; publishing a v2 folder as it is would copy all of them to the server
set -euo pipefail

games=${1:?the v2 games folder, e.g. ~/Documents/GitHub/zawosite-v2-vue/frontend/public/games}
out=${2:?the folder to write the prepared Games into}

for slug in cleaning-time full-life ping-pong-in-space the-last-raccoon; do
    source="$games/$slug"
    target="$out/$slug"
    [[ -e $target ]] && { echo "$target exists, remove it first" >&2; exit 1; }

    # the build's file prefix, from `loaderUrl = buildUrl + "/<prefix>.loader.js"`
    prefix=$(sed -nE 's|.*loaderUrl = buildUrl \+ "/(.+)\.loader\.js".*|\1|p' "$source/index.html")
    [[ -n $prefix ]] || { echo "$slug: no loaderUrl in index.html" >&2; exit 1; }

    mkdir -p "$target/Build"
    cp -r "$source/TemplateData" "$target/"
    for part in loader.js framework.js data wasm; do
        cp "$source/Build/$prefix.$part" "$target/Build/"
    done

    # Unity's mobile layout is the one that fills the page, which is what a frame on the Hub needs; the Hub has
    # its own fullscreen button, so the footer with Unity's goes
    sed -E \
        -e 's|class="unity-desktop"|class="unity-mobile"|' \
        -e 's|canvas\.style\.width = "[0-9]+px";|canvas.style.width = "100%";|' \
        -e 's|canvas\.style\.height = "[0-9]+px";|canvas.style.height = "100%";|' \
        "$source/index.html" > "$target/index.html"

    grep -q 'class="unity-mobile"' "$target/index.html" || { echo "$slug: patch did not apply" >&2; exit 1; }
    echo "$slug: Build/$prefix.* ($(du -sh "$target" | cut -f1))"
done
