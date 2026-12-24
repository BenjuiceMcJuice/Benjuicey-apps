# BACKLOG — Benjuicey Apps

Everything outstanding, one row each. **Why it matters lives in `DEVLOG.md` and `logs/`;** this file
only says what is left and who can do it.

Follows [the Benjuicey Apps backlog standard](https://github.com/BenjuiceMcJuice/Benjuicey-apps/blob/main/docs/backlog-standard.md)
(`Benjuicey-apps/docs/backlog-standard.md`). IDs are never reused.

**Kinds:** Check (go and look, no code) · Bug (wrong now) · Decision (needs a human choice) ·
Feature · Chore. **State:** Ready or Blocked.

`docs/backlog.md` stays where it is — that is the **product roadmap** for the platform (epics and
their task checklists). This file is the running to-do list. Different jobs.

---

## Open

| ID | Item | Kind | Who | State | Blocked on |
|---|---|---|---|---|---|
| BEJ-B2 | Rate limiting on the feedback Worker to prevent spam | Feature | Session | Ready | — |
| BEJ-B3 | Confirmation email to the submitter — needs a verified Resend domain | Feature | Session | Blocked | Resend domain |
| BEJ-B7 | Bring AI-Literate to app standard 1.0.0 — the *Benjuicey standards* table in its `CLAUDE.md`, a row in its backlog for every gap. Left out on 2026-12-12 by Ben's choice | Check | Session | Ready | — |
| BEJ-B10 | On the iPhone, once BEJ-B9 is on `main`: add `/admin` to the Home Screen, turn alerts on, send a test, then submit real feedback and tap the alert. Only tested against stand-in push services so far, never Apple's | Check | Ben | Blocked | Merge to `main` |

## Closed

| ID | Item | Closed |
|---|---|---|
| BEJ-B9 | Phone alerts for new feedback, and the fault console installable as "Tech Support" with a pixel-art icon | 2026-12-24 |
| BEJ-B8 | Drive Me Crazy on the portfolio and its feedback live — first submission (DRV-0001) seen | 2026-12-24 |
| BEJ-B5 | What a Disaster and Dungeon of Montor declare standard 1.0.0; gaps are WDA-B47–B50 and DOM-B213–B218. Portfolio link and Worker origin for Dungeon of Montor moved to `dungeonofmontor.pages.dev` (GitHub Pages retired 2026-09-30) | 2026-12-12 |
| BEJ-B6 | BetaLog's missing `public/_headers` handed to BetaLog as BTL-B172; BetaLog and RedPark declare standard 1.0.0 | 2026-12-12 |
| BEJ-B4 | Roll the backlog standard into new apps — now step 1–2 of the new-app checklist in `docs/app-standard.md` | 2026-12-12 |
| BEJ-B1 | `RESEND_API_KEY` is set — RedPark's first submission (RPK-0001) arrived by email | 2026-12-12 |
