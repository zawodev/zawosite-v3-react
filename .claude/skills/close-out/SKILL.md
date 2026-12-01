---
name: close-out
description: Land the current branch on main after the owner's merge consent ("merguj"): audit for agreed-but-missing work, merge the PR, tag, update the board, clean up. Use for both paths.
---

Finish the branch so that nothing worth knowing stays only in this conversation. Merge consent must be explicit (see `CLAUDE.md`); without it, ask "mergować?" and stop.

## 1. Audit

List every commitment from this conversation: decisions, requested changes, promised follow-ups, terms and ADRs agreed on. Check each against the branch (`git diff main...HEAD`), `CONTEXT.md`, the ADRs and the published issues. Path A: a leftover `prototype/` directory counts as a gap.

Every commitment found means continue. Any gap means **stop**: list the gaps in Polish and, for each, offer to fix it now (a separate commit), file it as a new issue with `needs-triage` (in the `docs/agents/ticket-format.md` layout, on the board in Backlog), or drop it. Do what the owner picks, then re-run the audit.

## 2. Release commit (path B only)

Bump the root `package.json` version and commit `chore(release): vX.Y.Z` on the branch: patch, unless the owner approved a minor for this PR (`docs/agents/git.md`). Push.

## 3. Merge

Make sure a PR exists (create one as `work-ticket` describes; path A: a Polish summary of the docs changes and links to the published issues). Then `gh pr merge <n> --merge --delete-branch`, followed by `git switch main && git pull --ff-only`.

## 4. Tag (path B only)

`git tag -a vX.Y.Z -m vX.Y.Z` on the merge commit, then `git push origin vX.Y.Z`.

## 5. Board

The ticket is closed and its board status is Done. A spec whose sub-issues are now all closed gets a closing comment and is closed too. Remove the local branch if `gh` left it behind.

## 6. Report

Polish, short: what was merged, the tag, the board state, any issues filed during the audit, and which ticket is now first in the frontier.
