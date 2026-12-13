# Backlog Standard — All Benjuicey Apps

**Version 1.0.1** · 2026-12-13 · [changelog](#changelog) · versioned as in [`app-standard.md` §0](app-standard.md#0-versions--how-a-change-here-reaches-every-app)


**This is the single source of truth for how outstanding work is tracked across every app Ben builds.**
Every app's own `CLAUDE.md` links back here. If you are recording something that still needs doing,
follow this — don't invent a per-app scheme.

> **Companion doc:** [`feedback-standard.md`](feedback-standard.md) does the same job for user feedback.
> This doc is about *our* outstanding work; that one is about *theirs*.
>
> **Parent doc:** [`app-standard.md`](app-standard.md) — how every app is set up end to end; this is the tracking part of it.

---

## The principle

**Status lives in exactly one file per repo. Everywhere else describes what a thing *is*, never what
state it is in.**

That single sentence is the whole standard, and it exists because of a measured failure. On
2026-09-12 an audit of BetaLog found **six standing claims wrong at once**: `CLAUDE.md` said a module
was "wired to nothing" while three components imported it; both `CLAUDE.md` and the reminders spec
said a feature was "not yet deployed" eight days after it went live; a backlog item read "built, not
deployed" when it had been released and the *real* open item — an unconfirmed Worker deploy that may
have left reminders silently dead for a week — was nowhere. Branch counts had nearly doubled
unnoticed, and a heading had said "NEXT" since July while four other things shipped past it.

Every one of those was cheap to check and none had been. They all had the same cause: **the same
fact was written down in three places and nothing forced them to agree.**

So: a doc index says "Grade pyramid — the model that replaces the consistent grade". Full stop. The
moment it also says "phase 1, not yet wired", it is a second source of truth that nobody will
remember to update.

---

## The three files

Each app repo keeps these, and they do not overlap:

| File | Answers | Shape |
|---|---|---|
| `BACKLOG.md` | **What is still outstanding?** | One table. Open rows only. Short. |
| `DEVLOG.md` | **What happened, and why?** | Narrative, newest first. Never a to-do list. |
| `logs/YYYY-MM-DD.md` | **What happened today, in detail?** | Granular working notes. |

The split matters because the three age differently. A DEVLOG entry is true forever — it describes a
day that happened. A backlog row is true until someone does the work. Mixing them is what produces a
1,600-line file with the to-do list buried two-thirds of the way down, which is exactly what BetaLog
had: its own DEVLOG carried a note near the top telling readers to *search* for the backlog heading,
which is a file admitting its structure does not work.

---

## `BACKLOG.md`

### The table

```markdown
| ID | Item | Kind | Who | State | Blocked on |
|---|---|---|---|---|---|
| BTL-B1 | Push Worker deploy — did it ever run? | Check | Ben | Ready | — |
| BTL-B5 | Phase 3 — likelihood | Feature | Session | Ready | — |
| BTL-B7 | Public profile reads `base` | Feature | Session | Blocked | BTL-B6 |
```

**Six columns, no more.** Every one earns its place:

- **ID** — the app's trigram from [`trigrams.md`](trigrams.md), then `B`, then a number: `BTL-B1`,
  `WDA-B7`. The `B` keeps backlog IDs from being mistaken for feedback refs, which are zero-padded
  on the same trigram (`BTL-0001`). **IDs are never reused** — a closed item's number is retired
  with it, so a commit or a spec can say `BTL-B5` forever and mean one thing.
- **Item** — one line. Enough to recognise it, not enough to explain it. If it needs a paragraph,
  the paragraph belongs in the DEVLOG or a spec and the row links to it.
- **Kind** — one of five, below.
- **Who** — `Ben`, `Session`, or a named outsider (`Heather`). **This is the column that earns the
  table.** A coding session cannot deploy a Worker, look at a screen behind sign-in, or re-date a
  goal; it re-reads those rows every time and can action none of them. Sorting by who can actually
  do the work is worth more than sorting by what kind of work it is.
- **State** — `Ready` or `Blocked`. Two states, because a third invites debate about which one
  something is in.
- **Blocked on** — another ID, a person, or a thing that has to exist first. `—` when Ready.

### The five kinds

| Kind | Means |
|---|---|
| **Check** | Someone has to go and look. No code. The answer might be "nothing is wrong". |
| **Bug** | Something is producing a wrong result or a broken screen right now. |
| **Decision** | Blocked on a human choice, not on effort. Say what the options are elsewhere. |
| **Feature** | New behaviour, or an enhancement to existing behaviour. |
| **Chore** | Housekeeping — branch cleanup, version bumps, doc refreshes, re-dating stale data. |

**Check is the kind most often missing and most often urgent.** BetaLog's single most serious open
item — whether a Worker deploy ever ran, and therefore whether push reminders have been dead since
4 September — is a Check. It needs two commands and no code, and it sat unrecorded for eight days
because the backlog had nowhere to put "go and find out".

### Closed items

Move them to a `## Recently closed` list at the bottom: **ID, item, date, one clause**. Trim it when
it gets long. The full story is already in the DEVLOG, which is the point of having both files.

Do **not** leave closed rows in the live table with strikethrough and a paragraph of history
appended. Whatadisaster's backlog reached the state where most rows were struck-through closed items
carrying their own archaeology inline — several hundred words each — and the handful of live items
were unfindable between them. A backlog that is mostly closed work is a backlog nobody reads.

### Ordering

Roughly by what should happen next, not by when it was raised. A dated "raised on" grouping tells
you about the past; a backlog is for the future. If the order matters enough to argue about, the
top few rows are the only ones worth arguing about.

---

## The rule that makes it stick

**Add one line to the app's pre-merge checklist in `CLAUDE.md`:**

> Update `BACKLOG.md` in the same commit as the work.

This is the only enforcement that has ever worked in these repos, because `CLAUDE.md` is what every
session reads first and the merge gate is already the place where things get checked. A backlog
updated "when we remember" is a backlog that is wrong within a fortnight — measured, not guessed.

Corollaries, all of which follow from the principle at the top:

- **A spec says what it specifies, not what is built.** Build status goes in the backlog, or in a
  DEVLOG entry describing the day it shipped.
- **A doc index says what each doc is for.** Not whether the thing it describes is live.
- **When a session ships something, it closes the row in the same commit.** Not in a follow-up.
- **When a session finds something it is not going to fix, it opens a row.** That is the mechanism
  by which "we noticed but nobody wrote it down" stops happening.

---

## Adopting it in a repo that has none

1. Create `BACKLOG.md` from whatever the DEVLOG currently calls its open items.
2. **Drop closed items** into `## Recently closed` as one line each; delete the archaeology, since
   the DEVLOG already has it.
3. Cut the backlog section out of `DEVLOG.md` and leave a one-line pointer to `BACKLOG.md`.
4. Add the checklist line to `CLAUDE.md`, and strip any status claims out of its doc index.
5. Check the first few rows against the code before trusting them. Assume they are stale — in the
   one repo where this was measured, six of them were.

## Adoption status

*When each app first adopted this standard — history, not the current state. The version an app is on now is in the* Benjuicey standards *table in its own `CLAUDE.md` ([app standard §0](app-standard.md#0-versions--how-a-change-here-reaches-every-app)).*

| App | Trigram | `BACKLOG.md` | Notes |
|---|---|---|---|
| BetaLog | `BTL` | ✅ 2026-09-12 | First adopter; the audit that produced this standard |
| What a Disaster | `WDA` | ✅ 2026-09-12 | Largest migration — closed rows carried inline history |
| Benjuicey Apps | `BEJ` | ✅ 2026-09-12 | `docs/backlog.md` stays: it is a product roadmap, not a to-do list |
| Public Disaster | `PUB` | ✅ 2026-09-12 | Trigram new, backlog-only until feedback is wired |
| Resilient | `RES` | ✅ 2026-09-12 | Trigram new, backlog-only until feedback is wired |
| Bristol Storm | `STM` | ✅ 2026-09-12 | Trigram new, backlog-only until feedback is wired |
| Dungeon of Montor | `DOM` | ✅ 2026-09-12 | |
| AI-Literate | `LIT` | ✅ 2026-09-12 | |
| BenMed | `MED` | ✅ 2026-09-12 | |
| IronLog | `IRN` | — | Single `index.html`, no DEVLOG — nothing to track yet |
| Walk With Me | `WLK` | — | Single `index.html`, no DEVLOG — nothing to track yet |
| RedPark | `RPK` | ✅ 2026-12-11 | Started with it |
| DriveMcDriveface | `DRV` | ✅ 2026-12-13 | Started with it; repo `driveMeCrazy` |

---

## Changelog

| Version | Date | Change | App work |
|---|---|---|---|
| 1.0.1 | 2026-12-13 | Adoption table: DriveMcDriveface | None |
| 1.0.0 | 2026-09-12 | First version — `BACKLOG.md`, the six columns, five kinds, the same-commit rule | — |
