# Git, versioning and releases

Two long-lived branches ([ADR-0012](../adr/0012-dev-and-main-branches.md)):

- **`dev`**: every change lands here. It is GitHub's default branch.
- **`main`**: what the server runs. It receives only releases and hotfixes, and every tag on it deploys.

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

Semver lives only in the root `package.json`. Workspace package versions are not maintained. The major version stays 3, because a new major means rewriting the site.

- **`dev`** carries the next minor as a prerelease: `X.Y.0-dev.N`. Every path B PR into `dev` sets N to one above the highest existing `vX.Y.0-dev.*` tag. Path A PRs and Dependabot PRs do not bump the version.
- **Release:** the owner decides that the minor on `dev` is complete and asks for a release. Open a PR `dev → main` titled `Release vX.Y.0`, whose last commit sets `X.Y.0`.

  Once it is merged, run on `main`:

  ```sh
  git tag -a vX.Y.0 -m vX.Y.0 && git push origin vX.Y.0 && gh release create vX.Y.0 --generate-notes
  ```

  Then open a PR into `dev` from a `chore/start-vX.Y+1.0-dev` branch cut from `dev`. That branch merges in `main` and sets `X.Y+1.0-dev.0`.
- **Hotfix:** set `X.Y.Z+1` on the hotfix branch, merge the PR into `main`, then tag it and create the release as above. Finally merge `main` back into `dev` through a PR from a `chore/merge-back-vX.Y.Z+1` branch cut from `dev`. When resolving the conflict in `package.json`, keep `dev`'s prerelease version.
- **Before v3.0.0:** `dev` carries `3.0.0-dev.N`, and the first `dev → main` release gives `v3.0.0`.

The owner's merge consent for a release or a hotfix also covers its merge-back PR into `dev`.

The version bump is the last commit on the branch before merge: `chore(release): vX.Y.Z[-dev.N]`. If another PR claimed the same N first, merge the base in again and bump again. After the merge, tag the merge commit with an annotated tag of the same name and push the tag.

## Deployment

The server runs `main` ([ADR-0011](../adr/0011-ci-built-images-and-deploys.md)). Every tag on `main` is a release to deploy, so only finished work reaches `main`.

Until automatic deploys exist, the owner deploys by hand with `deploy.sh <version>` on the server.
