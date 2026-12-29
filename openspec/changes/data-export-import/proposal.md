# Proposal

## Why

YRC-56 (subtask of YRC-14, overview page updates) asks for export-import. All ratings live in a local IndexedDB with no backend or sync: there is currently no way to back the data up, move it to another machine or profile, or recover it if the database is wiped — the extension even documents that reinstalling the unpacked extension destroys IndexedDB. A raw, versioned backup file with a merge-on-import path closes that gap.

## What Changes

- Add a full-database **export**: one JSON file containing a raw dump of every record in every store, exactly as stored, wrapped in an envelope with `formatVersion`, `dbVersion` (the schema version the dump came from), and `exportedAt`. Downloaded from the overview page as `youtube-ranker__yyyy-MM-dd.json`.
- Add a **merge import** from such a file:
  - VideoReviews upsert by `id`; when a file record is newer (`lastUpdated` wins) or local is missing, the file record is stored verbatim, timestamps included; otherwise local wins and the record is skipped.
  - AuthorReviews are never imported as data: an author is created only when missing (name taken from the file), and existing authors' names are left untouched.
  - `videoCount`, `averageRating`, and `lastUpdated` are recomputed for every affected author from the merged local video set.
  - Videos whose `authorAliases` resolve to no author in either the file or the local database (orphans) are skipped and reported.
  - Import is additive only — existing local records are never deleted by an import.
- Import asks the user for confirmation before merging (wording makes clear it is additive), then shows a summary (added / updated / skipped / orphaned counts).
- Files with an unknown `formatVersion` or a `dbVersion` newer than the running extension are refused before any write; older `dbVersion` values are accepted (today v1 → v1 is a direct load; the stamp is what makes future migrations possible).
- **Derived author `lastUpdated`**: an AuthorReview's `lastUpdated` becomes the newest `lastUpdated` among its linked VideoReviews instead of the wall-clock time of the last write. This makes recompute fully deterministic (import re-runs are pure no-ops) and changes one visible behavior: deleting a video no longer bumps its author to the top of the overview author list; the author repositions by its newest remaining video.

## Capabilities

### New Capabilities

- `data-portability`: Exporting the full stored review database to a versioned raw backup file, and merging such a file back in with lastUpdated-wins semantics, derived author stats, orphan reporting, validation, and result summaries.

### Modified Capabilities

- `multi-author-ratings`: the "Timestamps on videos and authors" requirement changes — author `lastUpdated` is derived from the author's linked VideoReviews (max video `lastUpdated`) rather than stamped with the current time on save; recompute writes only when a derived value actually changes.
- `overview-pages`: new requirement for the reserved overview toolbar hosting Export and Import controls (file picker, confirmation, result summary); author list ordering rule itself is unchanged.

## Impact

- **Layers**: `infrastructure` (new bulk-read export and dedicated import method in the storage layer; new `serviceWorkerClient` methods), `service-worker` (new `exportData` / `importData` message actions), `pages` (overview toolbar controls). No content-scripts changes.
- **Code**: `src/infrastructure/storage/authorReviews.storage.ts` (export/import methods, recompute change), `src/infrastructure/storage/db/dbConfig.ts` (version stamp source only), `src/infrastructure/serviceWorkerClient.ts`, `src/service-worker/storage-messages/registerStorageMessageHandlers.ts`, `src/pages/overview/OverviewPage.vue` (reserved `.overview__toolbar`), matching tests under `tests/`.
- **No storage shape change**: stores, key paths, and indexes are untouched, so there is no IndexedDB migration risk; `dbVersion` in the export envelope is forward-looking bookkeeping only.

## Out of Scope

- Per-author or partial exports (the format supports adding them later).
- Import from files with a `dbVersion` newer than the running extension (refused, not migrated).
- Replace/wipe imports, conflict prompting per record, and export of anything outside the two review stores.
- Cloud/sync or cross-device automation — export/import is a manual, user-triggered flow.
- Any change to how content-script surfaces rate videos.
