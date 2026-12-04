# Git, versioning and releases

Two long-lived branches ([ADR-0012](../adr/0012-dev-and-main-branches.md)):

- **`dev`**: every change lands here. It is GitHub's default branch.
- **`main`**: only releases and hotfixes, each with a GitHub Release.

Every change reaches either one as a PR merged with a merge commit, so branch history is preserved.

Branch protection enforces this on both, for admins too: a PR is required, the CI checks `Checks`, `Image (web)` and `Image (api)` must pass, and force pushes and deletion are refused. A job renamed in `.github/workflows/ci.yml` must be renamed here and in the protection as well, or every PR waits for a check that never reports. To set it up again:

```sh
for branch in dev main; do
  gh api -X PUT repos/zawodev/zawosite-v3-react/branches/$branch/protection --input - <<'JSON'
{
  "required_status_checks": { "strict": false, "contexts": ["Checks", "Image (web)", "Image (api)"] },
  "enforce_admins": true,
  "required_pull_request_reviews": { "required_approving_review_count": 0 },
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON
done
```

## Branches

Cut every branch from an up-to-date `dev` (`git switch dev && git pull --ff-only`). The one exception is a hotfix, which is cut from `main`. Slugs are short English kebab-case.

| Path | Pattern | Base | Example |
| ---- | ------- | ---- | ------- |
| B: ticket | `<type>/<issue#>-<slug>`, type is `feat`, `fix`, `refactor`, `chore` or `test` | `dev` | `feat/12-contact-form-validation` |
| A: design | `docs/<slug>`, or `docs/<issue#>-<slug>` when the session starts from an issue | `dev` | `docs/blog-entries` |
| Hotfix | `hotfix/<issue#>-<slug>` | `main` | `hotfix/40-catalog-crash` |
| Wayfinder research | `research/<issue#>-<slug>` | `dev` | `research/21-godot-web-headers` |

A research branch is throwaway. It holds one `docs/research/<slug>.md` and is never merged. The session that consumes it copies whatever is worth keeping into its own branch.

When the base moves under your branch, merge the base into the branch. Pushed branches are never rebased, because force pushes are denied.

## Commits

Conventional Commits in English, imperative mood: `feat(contact): validate email field`. Prefer several small commits, one per logical step, over one large one. Push your branch whenever it helps; it is yours.

## Merging

Merge with `gh pr merge <n> --merge --delete-branch` into the branch's base, and only after merge consent (see `CLAUDE.md`). The `close-out` skill owns this step.

## Versioning

A version is `3.MINOR.PATCH`, and it lives only in annotated git tags `vX.Y.Z`. No file in the repository holds it ([ADR-0012](../adr/0012-dev-and-main-branches.md)).

- **Major** stays 3, because a new major means rewriting the site.
- **Minor** counts releases. Whenever the owner wants something new on the server, the tip of `dev` is released, and the next merge opens a new minor. The roadmap names no versions: a feature ships in whichever release it is ready for, and no release waits for a planned feature.
- **Patch** counts merges into `dev`. Every PR merged into `dev` gets the next one, whatever it changes: tickets, docs, Dependabot updates and merge-backs alike.

### Tagging a merge into `dev`

Take the highest tag. If its line already has a GitHub Release, the merge opens the next line at `.0`; otherwise it gets the next patch:

```bash
git fetch --tags
latest=$(git tag -l 'v*' --sort=-v:refname | head -1)   # e.g. v3.0.17
line=${latest%.*}                                        # v3.0
if gh release list --json tagName --jq '.[].tagName' | grep -q "^$line\."; then
  next="${line%.*}.$(( ${line##*.} + 1 )).0"             # v3.1.0
else
  next="$line.$(( ${latest##*.} + 1 ))"                  # v3.0.18
fi
git tag -a "$next" -m "$next" origin/dev && git push origin "$next"
```

The tag goes on the merge commit, right after the merge. Until CI tags merges into `dev` by itself, the `close-out` skill does it.

### Release

The owner decides that a line is complete and asks for a release. The release is the tag on the tip of `dev`, for example `v3.0.17`; nothing is bumped.

1. Open a PR `dev → main` titled `Release v3.0.17`. Before merging, check that its head commit carries the tag (`git tag --points-at origin/dev`); if a merge landed without one, tag it first.
2. Merge it. The merge commit on `main` stays untagged: its tree is the tagged commit's.
3. Create the GitHub Release on the existing tag, with notes since the previous release (omit `--notes-start-tag` for the first one):

   ```sh
   gh release create v3.0.17 --verify-tag --latest --title v3.0.17 --generate-notes --notes-start-tag <previous release tag>
   ```

The next merge into `dev` then opens `v3.1.0` by the rule above.

### Hotfix

A hotfix continues the patches of the released line: after release `v3.0.17`, the first hotfix is `v3.0.18`, while `dev` is already on `v3.1.*`, so the numbers never collide.

1. Cut `hotfix/<issue#>-<slug>` from `main` and open a PR into `main`.
2. After the merge, tag the merge commit on `main` with the highest `v3.0.*` tag plus one patch, push it, and create its GitHub Release as above.
3. Merge `main` back into `dev` through a PR from a `chore/merge-back-<tag>` branch cut from `dev`. It is tagged like any other merge into `dev`.

The owner's merge consent for a release or a hotfix also covers its merge-back PR into `dev`.

## Deployment

The owner deploys by hand with `deploy.sh <version>` on the server, and any version may go there ([ADR-0011](../adr/0011-ci-built-images-and-deploys.md)):

- a release or any tag from `dev`, whose images CI publishes on every merge;
- a branch in progress, after publishing its images by hand as `sha-<short commit>` (the workflow's manual run).

Until the first release, a branch whose migration changes before its merge can leave the database out of step; reset the database then. After the first release, only tags go to the server.

A future systemd timer will deploy every new GitHub Release by itself. Only finished work reaches `main`, so it needs no human gate.
