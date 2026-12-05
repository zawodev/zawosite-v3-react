#!/usr/bin/env bash
# gives every merge into dev that has no version yet its tag, oldest first, by the rule in docs/agents/git.md,
# pushes the tags and prints HEAD's version without the v; run by CI on every push to dev
set -euo pipefail

released_lines=$(gh release list --limit 1000 --json tagName --jq '.[].tagName' | sed -E 's/\.[0-9]+$//' | sort -u)

next_version() {
    local latest line
    latest=$(git tag -l 'v*' --sort=-v:refname | head -1)
    line=${latest%.*}
    if grep -qx "$line" <<<"$released_lines"; then
        echo "${line%.*}.$((${line##*.} + 1)).0"
    else
        echo "$line.$((${latest##*.} + 1))"
    fi
}

# walk dev's own history back to its last tagged merge; a hotfix merged back sits on a second parent and is skipped,
# and two merges landing before CI catches up both get their tag
untagged=()
for commit in $(git rev-list --first-parent --max-count=100 HEAD); do
    [[ -n $(git tag --points-at "$commit" --list 'v*') ]] && break
    untagged=("$commit" "${untagged[@]}")
done
if ((${#untagged[@]} == 100)); then
    echo "no tagged merge in the last 100 on dev; tag one by hand first" >&2
    exit 1
fi

for commit in "${untagged[@]}"; do
    version=$(next_version)
    git tag --annotate "$version" --message "$version" "$commit"
    git push --quiet origin "$version"
    echo "tagged $(git log -1 --format='%h %s' "$commit") as $version" >&2
done

version=$(git tag --points-at HEAD --list 'v*' --sort=-v:refname | head -1)
echo "${version#v}"
