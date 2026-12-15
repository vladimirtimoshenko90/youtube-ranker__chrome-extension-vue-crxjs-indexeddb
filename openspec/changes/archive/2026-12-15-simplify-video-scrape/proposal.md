# Proposal

## Why

Watch-main and shared scrape helpers grew opaque multi-fallback ladders (polymer `.data`, duplicate `ytInitialData` parsers, UC scavenger hunts) that are hard to read and debug. We need a minimal, human-readable scrape model: explicit DOM first, then script `ytInitialData` only where it still earns its keep.

## What Changes

- Rewrite surface scrapers around a single rule: **visible DOM first** (hrefs, text, attributes, meta/path); **no polymer `.data` / `__data`** or parent-graph fishing.
- Use script **`ytInitialData` on watch-main and home** only to fill author fields still missing after DOM (`UC…` / collabs on watch; lockup `browseId` on home). Search, sidebar, and channel stay DOM-only.
- Remove home’s old Map index / live polymer-merge path; home resolves authors per card via DOM UC or lockup match on `contentId`.
- Slim `scrape.util` to small pure helpers; delete polymer browseId / stringify-regex paths.
- Update and slim scrape/inject fixtures under `tests/content-scripts/_fixtures/`: short YouTube-shaped spine; only tags/ids/classes used for scrape or inject (plus light layout spine for page shape); home happy-path is live-shaped (`/@` in DOM + minimal lockup `ytInitialData`); watch-main keeps minimal `ytInitialData` where owner DOM is handle-only/collab; soft-nav keeps primary-column `/channel/UC…`. Shared `_fixtures/human-preview.css` for human preview; drop per-file style blobs, empty sibling cards, and unused nesting.
- **Out of scope:** IndexedDB / author key migration; inject UI; polling interval redesign; changing the “no author id → no mount” product rule; service-worker / pages layers.

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `surface-injection`: Scrape source rules and soft-nav expectations — DOM-first; no polymer; `ytInitialData` on watch-main and home for authors after DOM miss.
- `multi-author-ratings`: Author-id discovery language — drop “card or page data” that implied polymer; require explicit DOM (or watch-main / home `ytInitialData` fallback) for `UC…`.

## Impact

- **Primary layer:** `content-scripts` (surface `scrape.*.ts`, `shared/scrape.util.ts`, `shared/ytInitialData.util.ts`, matching fixtures under `tests/content-scripts/`).
- Specs: delta updates to `surface-injection` and `multi-author-ratings`.
- No storage schema or overview UI changes.
