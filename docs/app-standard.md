# App Standard — How Every Benjuicey App Is Set Up

**Version 1.0.0** · 2026-12-12 · [changelog](#changelog)

**This is the one place that says what every app Ben builds must have, and how it is run.** Start a
new app from this list. Hold an existing app up against it whenever you like — anything an app is
missing is a `BACKLOG.md` row in that app.

It sits above two narrower standards and does not repeat them:

| Doc | Covers |
|---|---|
| **This doc** | What an app is made of and how work on it flows — repo files, branches, release, help, feedback, copy |
| [`backlog-standard.md`](backlog-standard.md) | How outstanding work is tracked — `BACKLOG.md`, `DEVLOG.md`, daily logs |
| [`feedback-standard.md`](feedback-standard.md) | How user feedback reaches the shared backend — schema, widget, registration |

Where those two say something, they win; this doc only links to them. **All three are versioned
the same way (§0), and an app declares the version of each that it follows.**

**Where the rules came from.** Almost all of this was learned on BetaLog (`HomeTrainingMcTrainingface`)
and carried to RedPark by hand on 2026-12-11. Those two repos are the reference implementations —
when this doc says "as BetaLog does", the file it means is named.

---

## 0. Versions — how a change here reaches every app

**This repo is the master copy.** The apps carry their own working copies of these rules (their
`CLAUDE.md`, SDLC guide and specs), because a session in an app reads that app. Versioning is what
keeps them in step: a change is made here once, gets a new version, and each app is brought up to it.

**Each standard carries a version** — `MAJOR.MINOR.PATCH`, at the top of the doc, with a changelog at
the bottom saying what changed and **what an app has to do about it**:

| Bump | When | App work |
|---|---|---|
| **Patch** `1.0.1` | Wording, examples, links — no rule changes | None. Apps need not record it |
| **Minor** `1.1.0` | A requirement added or tightened | Each app adopts it |
| **Major** `2.0.0` | A requirement removed, reversed or restructured | Each app adopts it, and may have to undo something |

Every edit to a standard bumps its version and adds a changelog row in the same commit. A rule
changed without a version bump is a change no app will ever pick up.

**Each app declares what it follows** — one block in its `CLAUDE.md`, near the top:

```markdown
## Benjuicey standards

This app follows the central standards in Benjuicey-apps/docs. Versions it is up to date with:

| Standard | Version |
|---|---|
| [App standard](https://github.com/BenjuiceMcJuice/Benjuicey-apps/blob/main/docs/app-standard.md) | 1.0.0 |
| [Backlog standard](https://github.com/BenjuiceMcJuice/Benjuicey-apps/blob/main/docs/backlog-standard.md) | 1.0.0 |
| [Feedback standard](https://github.com/BenjuiceMcJuice/Benjuicey-apps/blob/main/docs/feedback-standard.md) | 1.0.0 |

Where this file and a standard disagree, the standard wins unless this file says why.
```

That table is **the one place an app's version is recorded** — not here, not in the DEVLOG. It means
the app has been checked against that version; any gap it found is an open row in the app's
`BACKLOG.md`, naming the section (*app standard §2*).

**Releasing a new version of a standard:**

1. Change the standard, bump its version, add the changelog row — one commit here.
2. In each live app (§7), open a `BACKLOG.md` row: *Adopt app standard 1.1.0 — <the change>*.
3. Bringing an app up to it is one commit in that app: do the work (or open rows for what is left),
   update the app's working copies of the rule, change the version in its table, close the row.

**Checking where every app is:** read the *Benjuicey standards* table at the top of each live app's
`CLAUDE.md`. Any version below the current one here is an app with a row to do.

## 1. The repo — files every app has from its first commit

| File | What it is |
|---|---|
| `CLAUDE.md` | What the app is, the stack, commands, branches, file map, doc index, gotchas. Every session reads it first. Links back to this doc. |
| `BACKLOG.md` | Everything outstanding — the only place status lives ([backlog standard](backlog-standard.md)) |
| `DEVLOG.md` | What happened and why — milestones, newest first, never a to-do list |
| `logs/YYYY-MM-DD.md` | Today's work in detail, written as you go |
| `docs/guides/<app>_sdlc.md` | The dev → test → deploy workflow and the pre-merge checklist (§3). Copy RedPark's `redpark_sdlc.md` and change the names. |
| `docs/specs/` | One spec per feature. A spec says what a thing *is*; whether it is built is a backlog row. |
| `docs/specs/<app>_data_honesty_spec.md` | The copy standard (§6) |
| `docs/specs/<app>_help_and_feedback_spec.md` | The Help button, sheet, guide and widget (§5) |
| `docs/strategy/` | The brief — the problem, who it is for, the options considered |

**The status rule applies to all of them.** `CLAUDE.md`'s doc index says what each doc is *for*,
never whether the thing is built. That rule exists because one fact written in three places was
wrong in all three ([backlog standard](backlog-standard.md#the-principle)).

**Session start, every time:** `BACKLOG.md`, then `DEVLOG.md`, then the most recent daily log.

## 2. The stack — the default unless there is a reason not to

| Layer | Default | Notes |
|---|---|---|
| UI | React + Vite + Tailwind v4 | |
| Data / auth | Firebase — Firestore + Auth, its own project per app | Client config **in source** (public by design); security is the rules file, tested against the emulator |
| Hosting | Cloudflare Pages, auto-deploy from `main` | Preview deploy per branch |
| Server-side bits | Cloudflare Workers | Secrets via `wrangler secret put` or the dashboard, never in the repo |
| Offline / install | A PWA — manifest, icons, service worker | New cache name per release; `public/_headers` sets `no-cache` on `/`, `/sw.js` and the manifest so a release reaches phones on next open (RedPark's `app/public/_headers`) |
| Tests | Vitest for the pure functions in `src/lib`; ESLint | `npm test`, `npm run lint` |

A static single-file app is fine for something small — but once it has a DEVLOG it has everything in §1.

**Code rules that hold in every app:**

- **`src/lib` is pure.** Domain logic imports no React, so it can be unit-tested and imported from
  storage code without circular imports. One file may know the database (`storage.js` / `store.js`).
- **Dates are the phone's local day**, never `toISOString().slice(0, 10)` — that is UTC, and it dated
  BetaLog sessions wrong for an hour every night (BTL-B141).
- **Nothing made up passes for real.** A stand-in (fake lookup, placeholder data) is labelled as
  such in the data and on screen until the real thing replaces it.
- **Secrets never go in the repo.** `.gitignore` covers `.env.local` and `.dev.vars` from day one.

## 3. Branches and release

Two stages: **feature branch → `main`.** `main` auto-deploys, so **a merge into `main` is a live
release.** Nothing is committed to `main` directly. Cloud sessions get a `claude/…` branch; delete a
branch once merged. (BetaLog documented a third `preprod` stage and never once used it — previews
already give a real URL one stage earlier. The reasoning is in BetaLog's `betalog_sdlc.md`.)

**When a merge needs sign-off:**

| Change | Merge |
|---|---|
| Fixing something already broken in production | Go ahead — verify, merge, say what shipped |
| Documentation only | Go ahead |
| Anything new, or any visible change to a screen that works | Build, verify, push the branch, **wait to be told to merge** |

Approval to start work is not approval to release it. When unclear, ask.

**The pre-merge checklist** (in each app's SDLC guide) is the release gate:

- [ ] Build, tests and lint pass
- [ ] Verified running — on the branch's preview deploy, desktop and phone width
- [ ] `BACKLOG.md` updated in the same commit — close the row finished, open one for anything found
- [ ] Any spec whose status line is now wrong is fixed in the same commit
- [ ] `public/help.html` updated if anything the user can see was added, removed, renamed or moved
- [ ] Copy checked against the data honesty spec
- [ ] Today's log updated; `DEVLOG.md` (and the version) only if a milestone landed
- [ ] Separate deploys done — Firestore rules and Workers do **not** ship with the merge

**Version = milestone.** `package.json` `version` is bumped only when a `DEVLOG.md` milestone entry
lands — minor for a milestone, major when the product changes shape — in the same commit
(`npm version x.y.z --no-git-tag-version`). The build hash already identifies each release. The
version and build hash are shown in the app (the Help sheet footer).

**Preview-deploy traps** (both Pages + Firebase):

- Google sign-in fails on previews — Firebase's authorised domains take no wildcards. Use
  email/password there, or add that exact subdomain.
- Branch aliases are cut at 28 characters, so a long `claude/…` branch may have no alias URL. Use
  the per-commit URL from the Deployments tab.

## 4. Feedback — the shared widget, nothing app-local

Follow [`feedback-standard.md`](feedback-standard.md). In short, for a new app:

1. Register its `appId` and trigram in `worker/src/trigrams.ts`.
2. Add its **real** live origin to `ALLOWED_ORIGINS` in `worker/wrangler.toml`; merging redeploys the Worker.
3. One script tag in the app's `index.html`, with `data-no-button="true"`, opened from the app's own
   controls via a guarded `window.BenjuiceyFeedback.open()`.
4. Before releasing any control that opens it, see one real submission from the preview arrive.

**Never** an app-local feedback form, a `feedback/` collection, or an email address in the app.

## 5. Help — one button, one sheet, one guide

As BetaLog does (`src/components/layout/HelpSheet.jsx`, `public/help.html`); RedPark's
`redpark_help_and_feedback_spec.md` is the copy-ready version.

- **A HELP chip in the header** on every screen — `?` icon plus the word *HELP*, in the brand colour;
  the one coloured thing in the header. No badge, no pulse.
- **The Help sheet** — two cards: *How <App> works* (opens `/help.html`) and *Send feedback* (opens
  the widget). Footer: *Version x.y.z · build abc1234*.
- **`/help.html`** — a static, public page explaining every screen in plain words, linkable by
  section. It loads the widget itself and ends with a *Send feedback* button. It is kept current by
  the pre-merge checklist, not by a later doc pass.

## 6. Copy — data honesty

Every app that shows readouts about people has a data honesty spec, copied from BetaLog's
`betalog_data_honesty_spec.md` with the examples swapped for the app's own. The principle:
**what the app computes describes its records, never the person.** Absence is not evidence; a
figure carries its basis; thin data reads as thin; no inferred intent. It needs no code — it is how
copy is written and reviewed.

## 7. On the portfolio

An app counts once it is listed in `data/categories.ts` here — that page is the source of truth for
what is worth working on ([`CLAUDE.md`](../CLAUDE.md)). Adding it there is the last step of setting
an app up, after feedback works.

---

## New-app checklist

Do these in order; each is one backlog row in the new app until it is done.

1. Repo with the §1 files — `CLAUDE.md` with the *Benjuicey standards* table (§0) at the current versions, `BACKLOG.md`, `DEVLOG.md`, `logs/`, the SDLC
   guide, the data honesty and help-and-feedback specs, the brief.
2. Trigram picked and recorded in [`trigrams.md`](trigrams.md); the app added to the adoption tables
   in the backlog and feedback standards.
3. Stack scaffolded (§2) — build, test and lint scripts working; `.gitignore` covering secrets.
4. Cloudflare Pages project connected to `main`; first preview deploy checked.
5. Firebase project, rules file, rules tests against the emulator; rules deployed by hand.
6. PWA — manifest, icons, service worker, `_headers`.
7. Feedback registered and wired (§4) — one real submission seen.
8. HELP chip, Help sheet, `/help.html` (§5).
9. Added to the portfolio (§7).

## Changelog

| Version | Date | Change | App work |
|---|---|---|---|
| 1.0.0 | 2026-12-12 | First version, from BetaLog and RedPark's set-up | Declare the versions (§0); check against §1–§7 |
