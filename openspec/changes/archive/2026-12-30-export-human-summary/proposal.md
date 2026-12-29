# Proposal

## Why

YRC-69 asks for a quick high-level view of an exported backup for people opening the JSON in a text editor. The existing raw store arrays contain the information, but a small derived count summary makes the backup's size and contents immediately apparent.

## What Changes

- Add a top-level `_summary` to new export envelopes with `authorCount` and `videoCount` derived from the exported stores.
- Keep `exportedAt` top-level and treat `_summary` as human-facing only; import ignores it, and older backups without it remain valid.
- Clarify that only stored-record or import-relevant backup changes require a `dbVersion` increment.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `data-portability`: specify the optional-import, human-readable export summary and compatibility/versioning behavior.

## Impact

- **Primary layer:** infrastructure (`AuthorReviewsStorage.exportAll()`); tests and the `data-portability` spec are updated. No service-worker, page, or IndexedDB schema changes.
- **Out of scope:** importing or persisting summary counts, changing the `stores` payload, adding UI metrics, or incrementing `dbVersion` for this informational field.
