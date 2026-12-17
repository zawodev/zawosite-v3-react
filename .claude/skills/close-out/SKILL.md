---
name: close-out
description: Land the current branch on its base after the owner's merge consent ("merguj"): audit for agreed-but-missing work, merge the PR, tag the version, update the board, clean up. Use for every path, releases and hotfixes included.
---

Finish the branch so that nothing worth knowing stays only in this conversation. Merge consent must be explicit (see `CLAUDE.md`); without it, ask "mergować?" and stop.

## 1. Audit

List every commitment from this conversation: decisions, requested changes, promised follow-ups, terms and ADRs agreed on. Check each against the branch (`git diff <base>...HEAD`, base as in `docs/agents/git.md`), `CONTEXT.md`, the ADRs and the published issues. Path A: a leftover `prototype/` directory counts as a gap.

Every commitment found means continue. Any gap means **stop**: list the gaps in Polish and, for each, offer to fix it now (a separate commit), file it as a new issue with `needs-triage` (in the `docs/agents/ticket-format.md` layout, on the board in Backlog), or drop it. Do what the owner picks, then re-run the audit.

## 2. Merge

Make sure a PR exists (create one as `work-ticket` describes; path A: a Polish summary of the docs changes and links to the published issues). Then `gh pr merge <n> --merge --delete-branch`, followed by `git switch <base> && git pull --ff-only`.

## 3. Tag

Every merge gets its version as `docs/agents/git.md` (Versioning) prescribes; nothing is committed for it.

- **Into `dev`** (every path, Dependabot and merge-backs included): CI tags it. Wait for the Publish run on `dev` to finish, then confirm the tag with `git fetch --tags && git tag --points-at origin/dev`; a failed run is a gap to report.
- **Release:** before merging, check that the head of `dev` carries a tag; after merging, create the GitHub Release on that tag.
- **Hotfix:** tag the merge commit on `main` with the next patch of the released line and push it, create its GitHub Release, then open and merge the merge-back PR into `dev` under the same consent; CI tags that merge.

## 4. Board

The ticket is closed and its board status is Done. A spec whose sub-issues are now all closed gets a closing comment and is closed too. Remove the local branch if `gh` left it behind.

## 5. Report

Polish, short: what was merged, the tag, the board state, any issues filed during the audit, and which ticket is now first in the frontier.
