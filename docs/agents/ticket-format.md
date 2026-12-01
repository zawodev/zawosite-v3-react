# Issue format

Every issue the agents create (ticket, spec, follow-up) is split by reader: a short Polish part for the owner on top, a detailed English part for the implementing agent below. The owner reads the title and `Podsumowanie`; agents read everything and work from `Agent brief`.

## Title

Polish, as short as possible while still saying what the ticket does on a kanban card: aim for 50 characters or fewer. Example: `Formularz kontaktowy: walidacja email`. The PR for a ticket reuses its title.

## Body

```markdown
## Podsumowanie

<Polish, for the owner. What changes from the user's point of view; which views, routes,
endpoints or data are affected; the wider impact; which other issues it depends on, by name.
A few sentences by default, longer when the ticket is complex. No implementation minutiae.>

---

## Agent brief

**Parent:** <link to the spec issue, or omit the line>
**Blocked by:** <links to blocking issues, or "None (can start immediately)">
**Category:** enhancement | bug

### What to build

<the end-to-end behaviour this ticket makes work, from the user's perspective>

### Acceptance criteria

- [ ] <independently verifiable criterion>

### Implementation notes

<decisions already made: interfaces, types, behavioural contracts, the test seams agreed with the owner>

### Out of scope

<adjacent work this ticket must not absorb>

### Open questions for owner

<anything still undecided; omit the section when empty>
```

A **spec** issue uses the same `Podsumowanie` + `Agent brief` split; its brief holds these sections instead: Problem Statement, Solution, User Stories (a long numbered list, "As a <actor>, I want <feature>, so that <benefit>"), Implementation Decisions, Testing Decisions, Out of Scope, Further Notes.

## Durability

An issue may wait weeks while the code moves. Describe interfaces, types and behaviour; name no file paths or line numbers. A snippet is allowed only when a prototype produced it and it states a decision (schema, type shape, state machine) more precisely than prose.

## Comments

Issue comments are Polish. A comment meant for agents (handoff note, triage brief) opens with one Polish line, then continues in English.
