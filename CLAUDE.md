# CLAUDE.md — Benjuicey Apps

Guidance for Claude working in this repo. Read this before wiring up new
integrations (feedback, CORS, notifications, etc.).

## The app standard — how every app is set up

**`docs/app-standard.md`** is the central guide for every Benjuicey app: the repo files each one
has (CLAUDE.md, BACKLOG, DEVLOG, daily logs, SDLC guide, specs), the default stack, branches and
the release gate, the shared feedback widget, the Help button and guide, the data honesty copy
standard, and a new-app checklist. Start any new app from it; compare existing apps against it.
It links to `docs/backlog-standard.md` and `docs/feedback-standard.md` rather than repeating them.

## Scope rule: only spend effort on apps that are LIVE on the portfolio

The portfolio page is the source of truth for what's worth working on. An app
"counts" only if it appears in **`data/categories.ts`** (the app directory
rendered on the Benjuicey Apps homepage). Currently live there:

| App | `appId` | Live URL / origin |
|---|---|---|
| BetaLog | `betalog` | https://betalog.co.uk |
| What a Disaster | `whatadisaster` | https://whatadisaster.uk |
| AI-Literate | `ai-literate` | https://ai-literate.uk |
| Dungeon of Montor | `dungeonofmontor` | https://dungeonofmontor.pages.dev |
| RedPark | `redpark` | https://redpark.pages.dev |
| Drive Me Crazy | `drivemecrazy` | https://drivemecrazy-97j.pages.dev |

**Do NOT spend effort on apps that aren't listed on the portfolio page.**
Some appIds/trigrams are registered in `worker/src/trigrams.ts` (e.g.
`ironlog`, `walkwithme`, `benmed`) but are not live on the page — leave them
alone unless they're added to `data/categories.ts` first. Registering a
trigram is cheap and harmless; wiring CORS origins, feedback widgets, or
notifications for a non-live app is wasted effort.

When asked to "wire up all the apps" or similar, wire up **only the live ones**
and flag the rest rather than guessing at domains for apps that may not exist.

## Feedback system (the main shared infrastructure)

One Cloudflare Worker collects feedback from every live app into one shared
Firestore `submissions` collection, then fires a best-effort notification
email. Full write-up: **`docs/feedback-how-it-works.md`**; rules/schema:
**`docs/feedback-standard.md`**.

- The Worker (`worker/src/index.ts`) both writes to Firestore **and** sends the
  notification in the same `/submit` request — the DB has no triggers of its
  own. The save is the source of truth; the email is best-effort and never
  blocks a saved submission.
- Notifications: **Resend** (`RESEND_API_KEY` secret — a real `re_…` key turns
  them on; placeholders are ignored). Formspree was tried and retired — it
  spam-filters the Worker's server-side POSTs so no email ever fires (see
  DEVLOG 2026-07-14 session 2). Resend is the supported path.
- **Phone alerts** (Web Push) go out alongside the email, from
  `worker/src/push.ts` to every device that turned them on in `/admin`, which
  installs as the "Tech Support" app. The signing keys are generated into
  Firestore at `config/vapid`; deleting that document breaks every device's
  alerts. How to turn them on: `docs/feedback-how-it-works.md`.
- **Ticket statuses and closure codes live in one file: `lib/status.ts`** —
  imported by both the Worker and the `/admin` dashboard, so never hardcode
  either string in either place. The lifecycle is `new` → `in-progress` /
  `pending` → `resolved` → `closed`; "open" is a *view* (anything not
  resolved/closed), not a stored value; **both ends are system-assigned** —
  `new` is stamped by `POST /submit` and `closed` only by the 7-day auto-close
  sweep (`worker/src/sweep.ts`), and the Worker rejects either if hand-set, so
  only `in-progress`/`pending`/`resolved` are settable; and resolving
  **requires** a `closureCode` (`fixed`, `wont-fix`,
  `duplicate`, …) in the same request, with an optional free-text `closureNote`
  for the specifics. Rules: `docs/feedback-how-it-works.md`.
- **The Worker deploys itself** via `.github/workflows/deploy-worker.yml` on any
  push to `main` touching `worker/**` or `lib/**` (also dispatchable from the
  Actions tab). Don't tell Ben to run `wrangler deploy` by hand — merging is the
  deploy, and it must stay that way so a phone-only session can ship. Worker
  *secrets* are still set in the Cloudflare dashboard, not in CI.
- A browser submission only reaches the Worker if the app's origin is in
  `ALLOWED_ORIGINS` (`worker/wrangler.toml`). Add an origin here **only** for a
  live portfolio app — and use its *real* origin (Dungeon of Montor moved from
  `github.io` to `dungeonofmontor.pages.dev` on 2026-09-30).


## Backlog

**Status lives in exactly one file: `BACKLOG.md`.** Everywhere else — this file, any doc index,
every spec — describes what a thing *is*, never what state it is in.

**Update `BACKLOG.md` in the same commit as the work:** close the row you finished, open a row for
anything you found and are not fixing. That is the whole enforcement mechanism.

Read `BACKLOG.md` first at the start of a session, then `DEVLOG.md`, then the most recent daily log.

Standard: [`Benjuicey-apps/docs/backlog-standard.md`](https://github.com/BenjuiceMcJuice/Benjuicey-apps/blob/main/docs/backlog-standard.md)
