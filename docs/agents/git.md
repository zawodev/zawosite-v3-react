# Git, versioning and releases

One long-lived branch: `main`. Every change reaches it as a PR merged with a merge commit, so branch history is preserved.

## Branches

Cut every branch from an up-to-date `main` (`git switch main && git pull --ff-only`). Slugs are short English kebab-case.

| Path | Pattern | Example |
| ---- | ------- | ------- |
| B: ticket | `<type>/<issue#>-<slug>`, type is `feat`, `fix`, `refactor`, `chore` or `test` | `feat/12-contact-form-validation` |
| A: design | `docs/<slug>`, or `docs/<issue#>-<slug>` when the session starts from an issue | `docs/blog-entries` |
| Wayfinder research | `research/<issue#>-<slug>`: throwaway, holds one `docs/research/<slug>.md`, never merged; the session that consumes it copies what is worth keeping into its own branch | `research/21-godot-web-headers` |

When `main` moves under your branch, merge `main` into the branch; pushed branches are never rebased (force pushes are denied).

## Commits

Conventional Commits in English, imperative mood: `feat(contact): validate email field`. Prefer several small commits, one per logical step, over one large one. Push your branch whenever it helps; it is yours.

## Merging

`gh pr merge <n> --merge --delete-branch`, only after merge consent (see `CLAUDE.md`). The `close-out` skill owns this step.

## Versioning

Semver lives only in the root `package.json`; workspace package versions are not maintained.

Until the first release of this rewrite, the version stays `3.0.0-dev` and PRs do not bump it. The PR that completes the v3.0.0 MVP sets `3.0.0` and gets the first tag; the rules below apply from then on. Planned minors: v3.1.0 sign-in, v3.2.0 Roles and Friends, v3.3.0 comments (subject to design sessions).

- **Patch** for every path B PR, by default.
- **Minor** only when the owner explicitly approves it for that specific PR. Suggest it, with a reason, when a change is user-visibly significant; one approved minor does not carry over to the next PR.
- **Major** never: a major version means a rewrite of the site.
- Path A PRs (docs only) do not bump the version.

The bump is the last commit on the branch before merge: `chore(release): vX.Y.Z`. After merge, tag the merge commit on `main` with an annotated tag `vX.Y.Z` and push the tag.

## Deployment

Manual: the owner runs docker compose with `docker-compose.prod.yml` on the server. Planned: automatic deploy on new minor/major tags only; patch releases stay manual. This is why the patch/minor distinction matters.
