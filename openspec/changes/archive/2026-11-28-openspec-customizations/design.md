# Design

## Context

See proposal.md — Why. OpenSpec is initialized with empty guidance; Copilot instructions are obsolete. Product specs stay empty on purpose. Open YRC work clusters around YouTube DOM injection (playlist, history, SPA video nav, fullscreen, channel search, sidebar), then storage key cleanup (YRC-13) and optional Vue/Pinia share (YRC-15/25/26). Recent history shows selector fragility, URL query junk, hallucinated client APIs, and overview opens that must go through the SW.

## Goals / Non-Goals

**Goals:**

- Encode constraints that repeatedly burn agent time if rediscovered wrong.
- Steer proposals/designs toward existing seams (`content-scripts/main.ts` handlers, `injectRatings`, `serviceWorkerClient`, SW message handlers).
- Keep config short so it stays loaded and followed.

**Non-Goals:**

- Custom schemas/templates.
- Baseline specs for the whole product.
- Copying Vue style guides into `context:`.
- Pre-deciding Pinia/PiniaColada or ID-key migration (those are separate YRC changes).
- Any extension runtime change in *this* change.

## Decisions

### 1. `context:` — agent efficiency over encyclopedia

Intended `context:` lines (apply writes these into `openspec/config.yaml`):

- Personal Chrome MV3 YouTube Ranker; ratings are local-only IndexedDB; no backend/sync.
- Never reinstall the unpacked extension to apply updates — refresh the existing load; reinstall changes the extension ID and wipes IndexedDB.
- Layers: `content-scripts` (YouTube DOM inject) | `service-worker` (IndexedDB + privileged `chrome.*`, including opening overview pages) | `pages` (overview UIs) | `infrastructure` (shared Vue + `serviceWorkerClient`). Content scripts and pages must use `serviceWorkerClient` for storage/navigation — do not open IndexedDB or use privileged chrome APIs from those contexts.
- Persist/compare video URLs only after sanitizing (strip non-essential query params; keep `v=`). Dirty URLs caused real bugs.
- Non-watch injection contexts are read-only; editable rating UI is watch-main.
- YouTube DOM/selectors change often; extend the existing per-surface handlers / `injectRatings` patterns rather than one-off DOM hacks. Today surfaces are polled on an interval in `content-scripts/main.ts`.
- Author reviews are keyed by `authorUrl` in IndexedDB today; do not change key strategy without an explicit migration plan (see YRC-13).
- Issue tracking: Jira project `YRC`. Prefer one YRC-tied change when an issue exists. Grow `openspec/specs/` via archive; do not baseline the whole app first.
- Do not invent storage/client APIs — extend `serviceWorkerClient` and matching SW handlers. Do not add state libraries unless the change explicitly targets that work.

**Alternatives considered:** Dumping full stack/Vue conventions into `context:` — rejected (discoverable; dilutes signal).

### 2. Light `rules` aligned to backlog

- `proposal`: When a Jira issue exists, name the `YRC-*` key; always state out of scope; name primary layer(s) touched (`content-scripts` / `service-worker` / `pages` / `infrastructure`).
- `design`: Prefer extending existing injection handlers, `injectRatings`, broadcasts, and `serviceWorkerClient`/SW message actions over new frameworks or parallel abstractions. Call out IndexedDB/migration risk if storage shape changes.
- `tasks`: Prefer small chunks (roughly ≤2 hours). For YouTube UI injection work, include a manual verification note for the affected surface(s).

**Alternatives considered:** Heavy operations guidance — deferred until after 1–2 product applies.

### 3. Schema/templates stay default

Keep `schema: spec-driven` and package templates.

### 4. Delete Copilot instructions; do not relocate

Delete `.github/copilot-instructions.md`; remove empty `.github/` if nothing remains.

### 5. `skip_specs: true`

Tooling-only; no product requirement deltas.

## Risks / Trade-offs

- [Context too long → ignored] → Keep to short bullets; revisit after first product ticket if agents still miss a constraint.
- [Over-constraining future Pinia/ID migration] → Context forbids casual invention, not those explicit YRC tickets.
- [Duplicate doctor checks in tasks] → Single doctor verification after config edit is enough.

## Migration Plan

1. Write `openspec/config.yaml` context + rules from Decisions 1–2.
2. Delete Copilot instructions file / empty `.github/`.
3. `openspec doctor` sanity check.
4. Later: one commit after apply (+ archive) per project commit convention.
