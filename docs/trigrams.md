# App Trigrams

Trigrams lock in the ref ID sequences (e.g. `BTL-0001`). Do not change these once submissions exist.

They are also the prefix for backlog IDs, which add a `B` to stay clear of feedback refs:
`BTL-B1` is a backlog item, `BTL-0001` is a feedback submission. See
[`backlog-standard.md`](backlog-standard.md).

`PUB`, `RES` and `STM` were added on 2026-09-12 for backlog IDs; those three apps have no
feedback widget yet, so no submission sequence has started against them.

`DRV` was added on 2026-12-13 for backlog IDs. It is not in the Worker's `trigrams.ts` yet — that
waits for the app's name (its `appId`) and a live origin.

| Trigram | App | Repo | Description |
|---------|-----|------|-------------|
| `BEJ` | Benjuicey Apps | Benjuicey-apps | Portfolio and platform hub |
| `MED` | BenMed | BenMed | Medical app |
| `BTL` | BetaLog | HomeTrainingMcTrainingface | Climbing training PWA |
| `IRN` | IronLog | Hometraining | Home training tracker |
| `WLK` | Walk With Me | Walkwithme | Walking app |
| `WDA` | What a Disaster | Whatadisaster | Emergency exercise simulator |
| `LIT` | AI-Literate | ai-literate | Practical guide to AI |
| `DOM` | Dungeon of Montor | dungeonofmontor | Roguelike dungeon crawler |
| `PUB` | Public Disaster | Publicdisaster | Public-facing disaster resource |
| `RES` | Resilient | resilient | Resilience app |
| `STM` | Bristol Storm | BristolStorm | U10 basketball club site |
| `RPK` | RedPark | RedPark | Car park check for a climbing centre |
| `DRV` | DriveMcDriveface (working title) | driveMeCrazy | Driving smoothness PWA for a dash cradle |
