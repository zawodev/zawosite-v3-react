---
name: publish-design
description: Turn a finished design session (path A) into a spec and tracer-bullet tickets on the board. Use when the owner says the design is ready for the board, e.g. "wrzucaj na boarda".
---

Synthesise what the session already decided; interview nothing new. The owner confirms once, then everything is published. Merging the session's `docs/` branch is `close-out`'s job afterwards.

## 1. Draft

From the conversation, the docs changed on this branch and the code, draft:

- **Tickets**: tracer bullets. Each one cuts a narrow but complete path through every layer it touches, is demoable or verifiable on its own, and fits one fresh agent session. Prefactoring comes first as its own ticket. A wide mechanical refactor goes expand, migrate in batches, contract instead of slicing. Give each ticket its blocking edges.
- **Test seams**: the highest seams possible, as few as possible, existing ones preferred.
- **Spec**: only when there is more than one ticket. A single ticket carries the decisions in its own brief.

When the session started from an existing issue, that issue becomes the spec or the single ticket: rewrite it rather than duplicating it.

## 2. Confirm

One Polish message: the seams, then the numbered tickets, each with its Polish title, what it delivers, and what blocks it. Ask whether the granularity, the edges and the seams are right. Revise until the owner says ok. This is the only confirmation.

## 3. Publish

All issues follow `docs/agents/ticket-format.md` and the operations in `docs/agents/issue-tracker.md`.

1. The spec, if any: label `spec` plus its category; board status Backlog.
2. Tickets in dependency order, blockers first, so each one can reference real issues: label `ready-for-agent` plus `bug` or `enhancement`; attach as a sub-issue of the spec; add native `blocked_by` edges; board status Ready.

Published means every issue is created, labelled, linked and on the board with the right status. Report in Polish: the spec and tickets by name, with links, in the order a ticket session can take them. Then wait for merge consent, which goes to `close-out`.
