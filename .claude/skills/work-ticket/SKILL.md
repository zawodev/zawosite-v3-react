---
name: work-ticket
description: Implement one issue from the board (path B). Use when the owner hands over an issue number or link to implement, or asks to continue work on a ticket branch.
---

Implement a single ticket test-first on its own branch and hand it to the owner for local review. Merging is `close-out`'s job, never this skill's.

## 1. Read

Read the issue with comments, its parent spec, and its blockers (`docs/agents/issue-tracker.md`). Read `CONTEXT.md` and the ADRs touching the area. Continuing an existing ticket branch: read its commits and any handoff comment, then resume at the step they point to.

## 2. Gate

The ticket is **ready** when it is open, labelled `ready-for-agent`, not a `spec`, has no open blockers, and is unassigned or assigned to the owner. Its brief must be concrete enough to write the first failing test from.

Not ready: stop immediately. In a few Polish sentences tell the owner what is missing, then offer two ways on:

- path A for this ticket, a design session that fills the gaps and updates the issue;
- path B for a ready ticket instead: name one from the frontier (open, `ready-for-agent`, unblocked, unassigned), or say none exists.

Add `needs-info` with a comment listing the missing facts when the gap is in the spec rather than a blocker. Wait for the owner's choice.

## 3. Claim

`gh issue edit <n> --add-assignee @me`, set the board status to In Progress, then create the branch from fresh `dev` (`docs/agents/git.md`).

When the ticket clearly splits into several sizeable stages, name the stages to the owner now. Each stage runs steps 4–6 and waits for the owner's review before the next one starts; only the final stage goes to `close-out`.

## 4. Build

Call the Skill tool for `tdd` and work red-green-refactor at the seams the brief names. Run typecheck and the single test file you are touching regularly. Commit each logical step (Conventional Commits) and push the branch when useful. Bugs that resist a quick fix: call the Skill tool for `diagnosing-bugs`.

## 5. Done

Done means all of these hold, checked in this order:

1. full test suite, typecheck, lint and format are green (root `package.json` scripts);
2. the Skill tool for `code-review` ran against the merge-base with `dev`, and every finding is fixed or explicitly reported as left;
3. for a change the owner can see, the app was launched (Skill tool `run`) and the change observed working;
4. everything is committed and pushed.

## 6. Hand over

Open the PR (or update it, for a later stage): Polish title equal to the ticket title, Polish body with the report below plus `Closes #<n>` (for an intermediate stage use `Part of #<n>`). Set the board status to In Review. Post the same report in chat:

```markdown
**Co się zmieniło** — <behaviour, in the owner's terms>
**Jak sprawdzić** — <exact commands, URLs, clicks, expected result>
**Na co uważać** — <risks, edge cases, behaviour that changed on purpose>
**Czego nie sprawdziłem** — <gaps, or "nic">
```

The owner reviews in chat and never answers on GitHub, so everything they must check or decide goes in that chat report. For a change they can see, leave the dev stack running and put the localhost URLs in **Jak sprawdzić**, so they can click through it themselves. Screenshots and reports on the issue are history for later agents. When a ticket asks for the owner's approval in a comment, their approval in chat counts: copy it to the issue in one line.

Then wait. Feedback means another round of steps 4–6. Merge consent hands over to `close-out`.
