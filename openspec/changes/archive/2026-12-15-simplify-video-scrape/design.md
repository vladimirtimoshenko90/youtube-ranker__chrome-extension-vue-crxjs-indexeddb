# Design

## Context

See proposal.md — Why. Today watch-main author resolution is polymer `.data` → script `ytInitialData` → DOM + UC scavenger; home has a separate `ytInitialData` index plus live polymer merge; `scrapeUtils` walks element `.data` graphs. Product still requires `UC…` author ids to mount (no storage key change). Live YouTube owner chips are usually `/@handle` only; collab chips often lack per-author hrefs.

## Goals / Non-Goals

**Goals:**

- One readable pipeline: explicit DOM → (watch-main / home) `ytInitialData` for missing authors → else null.
- Delete polymer `.data` usage; shared `ytInitialData.util` works on parsed objects only (watch owner + home lockup authors).
- Keep fixtures green under the new rules; prefer short surface scrapers over shared cleverness.

**Non-Goals:**

- Redesigning inject UI, polling, or IndexedDB author keys.
- Guaranteeing home inject when both DOM and script lack a `UC…` for that card.
- Parsing `ytInitialPlayerResponse` (not required if watch / home `ytInitialData` covers authors).

## Decisions

### 1. Allowed sources

| Source | Allowed? |
|--------|----------|
| Rendered DOM (text, href, attributes, meta, URL path) | Yes — all surfaces |
| Script `ytInitialData` | Yes — watch-main and home, after DOM miss for authors |
| Polymer `.data` / `__data` | No |

**Alternative considered:** Treat `.data` as “on the page.” Rejected — not visible in HTML snapshots, not debuggable.

### 2. Watch-main author flow

```
videoId  <- URL v=
title    <- primary watch title h1
authors  <- owner / primary-column links with /channel/UC… (+ name/@)
        <- else parse script ytInitialData (guard: currentVideoEndpoint.videoId === v=)
             single owner or collab listItems browseIds
        <- else null
```

Keep a **narrow** primary-column `/channel/UC…` DOM lookup for soft-nav leftovers (fits “explicit DOM,” covers existing `nav-after-home` fixture). Do not scan the whole document (sidebar decoys).

**Alternative considered:** Fail closed on soft-nav until watch-shaped `ytInitialData` arrives. Deferred — keep the small DOM fallback that already has a fixture.

### 3. Non-watch surfaces

- **Search / sidebar:** DOM only (fixtures already use `/channel/UC…` hrefs).
- **Channel:** DOM card + explicit page identity (`meta[itemprop=channelId]` or `/channel/UC…` path) as author id fallback when the card lacks UC — still HTML-visible, not polymer.
- **Home:** DOM for id/title; authors from DOM `/channel/UC…` when present, else lockup `browseId` in script `ytInitialData` for that card’s `contentId` (mirrors live home: `/@` in HTML, UC in script). No Map index / live polymer merge.

### 4. Shared helpers

Keep: `isChannelId`, `aliasFromPath` / `aliasFromText`, `videoInfoFromLink`, `authorFromDom` (href/`/channel/` + optional explicit fallback id), `pageChannelId` (meta, else `/channel/` path). Lockup scrapes are inlined per surface — one source each for id/title/author; fail closed (no title-attr / image-href / videoId-as-title ladders).

Remove: `browseIdFromElementData`, `matchInNearbyData`, and any polymer title regex.

**Collab JSON:** private `browseEndpoint` walker lives inside `ytInitialData.util` (JSON only) — never against element `.data` or in DOM `scrape.util`.

**ytInitialData module:** `shared/ytInitialData.util.ts` works on a **parsed object** (or script text → parse): watch owner/collab authors + home lockup authors by `contentId`. Page script lookup stays in surface scrapes (DOM). No home index Map, live merge, or throttle.

### 5. Spec / fixture alignment

- Home fixture: live-shaped `/@handle` author link + minimal browse-shaped `ytInitialData` lockup with `browseId` for the card video id.
- Watch-main happy-path / multi-author: keep minimal `ytInitialData` as the author source when owner DOM is handle-only or collab-hidden (mirrors real snapshots).
- Soft-nav fixture: unchanged intent (primary-column `/channel/UC…` + unusable home-shaped script + sidebar decoy).

### 6. Minimal fixture DOM (all surfaces)

Fixtures must structurally resemble the corresponding snapshot spine (`ytd-app` → page type → primary / card), but stay at the **very minimal** level for scrape/inject tags. Preview layout may use a **single shared** `_fixtures/human-preview.css` (linked from each HTML) so opened fixtures still look YouTube-shaped — do not duplicate large per-file `<style>` blocks.

| Keep | Drop |
|------|------|
| Ids/classes scrape or inject query | Per-fixture preview `<style>` blobs |
| One real card / one watch owner block; optional gray `fixture-stub` siblings for preview density | Extra fake scrape/inject cards |
| Author href + name text; masthead / thumbnail / layout classes needed for page shape | Touch-feedback, badges, menus, deep avatar image trees, view counts |
| Small watch / home `ytInitialData` when UC is not on author DOM | Polymer `.data` |
| Shared `human-preview.css` for human preview | |

Do not invent flat “fake” markup that no longer looks like YouTube ancestry; trim leaves and chrome, not the path the scrapers walk.

## Risks / Trade-offs

- [Home inject depends on lockup present in script for that video id] → Accept; match by `contentId`; fail closed when missing.
- [ytInitialData parse fragility / size] → Guarded parse; videoId / contentId match; fail closed on parse errors.
- [Collab DOM has names without hrefs] → Authors from `ytInitialData` listItems on watch-main only.
- [No IndexedDB migration risk] → Author keys remain `UC…`.

## Migration Plan

Ship as content-script-only refactor. Refresh the unpacked extension load (do not reinstall). Roll back by reverting the change branch. No data migration.

## Open Questions

None blocking — soft-nav DOM fallback and home lockup `ytInitialData` author path are decided above.
