# Proposal

## Why

**YRC-24**: users cannot save fine-grained video ratings such as 4.4, 4.6, or 4.9. The shared star control already produces tenth-precision values, but editable saves are forced to whole stars, so nuance is lost even though storage and readonly display already tolerate floats.

## What Changes

- Allow persisted video ratings at **0.1** granularity (e.g. 4.4, 4.6, 4.9) within the existing 1–5 star range.
- Stop coercing editable star input to integers; keep skipped / null rating behavior unchanged.
- Align entity/docs comments that still describe ratings as whole stars only.

## Capabilities

### New Capabilities

- `video-ratings`: How users assign, persist, and view per-video star ratings (including fractional precision) via the shared rating UI and local storage path.

### Modified Capabilities

- None (no main specs yet; this seeds `video-ratings`).

## Impact

- Primary layer: **infrastructure** (`Rating.vue` and related rating types/comments).
- Downstream consumers (content-script injects, overview pages) already render partial fills and compute fractional author averages — expect little or no surface-specific work.
- No IndexedDB schema migration; `rating` remains a number.
- No new dependencies; continue using `vue3-star-ratings`.
- Out of scope: numeric text readout next to stars; half-star-only snapping; min/max UI redesign; rating filters/sorts; export/import (YRC-14); ID-key migration (YRC-13); new injection surfaces.
