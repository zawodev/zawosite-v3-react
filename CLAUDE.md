# zawosite

The owner's personal website, third major version. Solo project: one owner working with agents.

## Hard rules

- **Language.** Owner-facing text is Polish: chat, PR titles and descriptions, issue titles, the `Podsumowanie` section of issues, issue comments. Everything else is English, including your own reasoning: code, identifiers, code comments, commit messages, branch names, labels, `CONTEXT.md`, everything under `docs/`. Glossary terms from `CONTEXT.md` stay English inside Polish text. UI copy is bilingual: write every string into both `messages/en.json` and `messages/pl.json` in the same PR ([ADR-0013](docs/adr/0013-bilingual-hub-with-locale-prefix.md)).
- **`dev` and `main` move only through merged PRs.** Commit and push freely to a branch you created. Merge only after the owner explicitly tells you to merge in chat ("merguj"). Approval of the work ("wygląda dobrze") is a review verdict, not merge consent: ask one question, "mergować?".
- **Attribution-free.** Commits, PRs, issues and comments carry no AI attribution (no `Co-Authored-By`, no "Generated with" footer). This overrides any default trailer.
- **Permanent deletion needs consent:** anything git history cannot restore, such as docker volumes, database contents, untracked or ignored files, `.env*` files, issues, projects.
- **Commit before switching branches.** Uncommitted work is never stashed, reset or checked out over.
- **Code comments** explain why, never what. Start lowercase, no trailing period on a one-liner, identifiers and proper nouns keep their spelling. Comments describe the code as it is; history lives in git.

## Entry paths

Classify every session from context; the owner does not name skills.

- **Path A: design.** The owner wants to discuss what the site should do or how it should be built. Create a `docs/` branch ([git.md](docs/agents/git.md)), then call the Skill tool for `grilling` and `domain-modeling`. Output is docs (`CONTEXT.md`, ADRs, `docs/research/`) and board entries, never implementation. When the owner says the design is ready for the board ("wrzucaj na boarda"): `publish-design` skill.
- **Path B: ticket.** The owner hands over an issue to implement: `work-ticket` skill.
- **Path C: dependencies.** The owner asks to handle updates, or Dependabot PRs or alerts are open: [dependencies.md](docs/agents/dependencies.md).

Every path ends with the `close-out` skill once the owner gives merge consent.

**Handoff** (the owner says "handoff"): commit and push everything to your branch, then leave a handoff note where the next session will look: a comment on the ticket (path B) or a draft PR (path A). One Polish line for the owner, then an English section with current state, next steps and suggested skills; link issues and commits rather than restating them.

## Reference

- Branches (`dev` and `main`), commits, versioning, releases, hotfixes: [docs/agents/git.md](docs/agents/git.md)
- Issue and spec format (Polish/English split): [docs/agents/ticket-format.md](docs/agents/ticket-format.md)
- API modules (layout, file roles, errors, tests, generated clients): [docs/agents/api-modules.md](docs/agents/api-modules.md)
- Research notes go to `docs/research/<slug>.md`. Prototypes go to `prototype/<slug>/` and are deleted before merge; the decision they produced lands in a spec, ticket or ADR.

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues (zawodev/zawosite-v3-react) via the `gh` CLI, with a GitHub Projects board. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary plus `spec`: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `CONTEXT.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
