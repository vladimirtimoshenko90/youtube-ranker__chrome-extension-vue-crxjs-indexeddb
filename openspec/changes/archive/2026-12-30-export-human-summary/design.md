# Design

## Context

See proposal.md — Why. `AuthorReviewsStorage.exportAll()` already reads both stores in one readonly transaction and returns them under `stores`; `importData()` reads the version and store records without validating or consuming unknown summary fields.

## Goals / Non-Goals

**Goals:** Make the exported file's contents easy to assess by inspection without changing the raw store records or import behavior.

**Non-Goals:** Add persisted metrics, calculate analytics, or display counts in the extension UI.

## Decisions

- Add top-level `_summary` counts from the arrays already read by `exportAll()`. This avoids extra database work and keeps the summary about the exact snapshot being exported.
- Keep `exportedAt` and `stores` unchanged. The summary is separate from the canonical timestamp and raw data payload.
- Do not increment `dbVersion`: `_summary` is informational, ignored on import, and not part of the stored-record or import compatibility contract. Older backups without it remain importable.

## Risks / Trade-offs

- **[Summary could be mistaken for authoritative data]** → Clearly document and test that imports ignore it; derive counts from the exported arrays rather than maintained counters.

## Migration Plan

No IndexedDB migration is needed. The importer accepts older files without `_summary` and ignores `_summary` in newer files.
