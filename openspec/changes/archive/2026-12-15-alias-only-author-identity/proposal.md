# Proposal

## Why

Inject and storage currently require a YouTube channel id (`UC…`) as author identity, but that id is often absent from the DOM. Scrape then fails and rating UI never mounts, so the extension is unusable in common corner cases. Real page snapshots show `@` handles are reliably present; keying authors by alias makes scrape and storage simpler and inject far more stable. No YRC ticket drives this change.

## What Changes

- **BREAKING**: Author identity becomes the YouTube handle (alias) only — stop requiring or storing channel ids (`UC…`) for scrape success, inject, or IndexedDB keys.
- **BREAKING**: `AuthorReview` primary key becomes `alias` (real handle, no leading `@`); remove the old `id` (UC) key and the separate denormalized `alias` field.
- **BREAKING**: `VideoReview.authorIds` becomes `authorAliases: string[]`.
- Scrape succeeds when at least one author `/@…` alias (plus name) is available from explicit DOM; no inventing ids.
- Stop using script `ytInitialData` for author identity on inject paths (util file remains in the repo for possible later use).
- Overview / author-overview navigation and query params use `alias` instead of `authorId`.
- Update happy-path fixtures and scrape/inject tests to alias-based DOM (no UC-required happy path).
- No automated IndexedDB migration — operator drops/wipes local `rankerDb` before using the new schema.

### Out of scope

- Author merge / dedupe when a channel renames its handle
- Reintroducing UC as a stored field or dual-key identity
- Deleting `ytInitialData.util.ts`
- Backend/sync or non-local storage
- Author-less inject (videos with no scrapable `/@` alias still skip the widget)

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `multi-author-ratings`: Author directory and video↔author links keyed by alias (`AuthorReview.alias`, `VideoReview.authorAliases`); all former “author id / UC…” requirements retargeted; protective upsert refreshes `name` only.
- `surface-injection`: Scrape/inject happy path requires scrapable `/@` alias from DOM; drop `ytInitialData` and `/channel/UC…` as author-identity sources for inject; fixtures and SPA watch-main scenarios updated accordingly.

## Impact

- **content-scripts**: `scrape.util` / per-surface scrapes, inject payloads, rating inject components keyed by alias; stop calling `ytInitialData` for authors (keep util file).
- **infrastructure**: `AuthorReview` / `VideoReview` entities, `dbConfig` keyPath/indexes, `AuthorReviewsStorage`, `AuthorInput`, `serviceWorkerClient` message shapes.
- **service-worker**: storage message handlers, author cache keys, broadcasts, overview open-by-alias.
- **pages**: overview / author-overview URLs and UI that currently use `authorId`.
- **tests**: content-script fixtures and any storage/client tests asserting UC/`authorIds`.
- **ops**: existing local DB incompatible after load; wipe required (no migration code).
