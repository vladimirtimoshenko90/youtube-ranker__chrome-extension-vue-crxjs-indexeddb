# Proposal

## Why

**YRC-43**: after fractal ratings (YRC-24), a click at the left edge of the first star still saves `1` because editable input is clamped to a minimum of 1. Users should be able to persist intentional sub-1 tenths such as `0.3`.

## What Changes

- Widen the allowed non-skipped rating range from **1–5** to **0.1–5** at the same 0.1 granularity (e.g. 0.1, 0.3, 0.9).
- Stop clamping editable star emits below 1 up to 1; keep snap-to-tenth and max 5.
- Update `video-ratings` requirements and entity/docs comments that still state a 1–5 floor.
- Ensure overview/readonly display treats low sub-1 values as present ratings (not empty), without treating bare `0` as a valid intentional rating.

## Capabilities

### New Capabilities

- None

### Modified Capabilities

- `video-ratings`: Change the allowed numeric rating floor from 1 to 0.1 so sub-1 tenths persist and display correctly; keep skip/null and whole-star behavior.

## Impact

- Primary layer: **infrastructure** (`Rating.vue` clamp; `VideoReview` comment).
- Secondary layer: **pages** if overview rows use truthy checks that would hide low ratings (e.g. `v-if="review.rating"` is fine for 0.3 but must not treat empty/`null` as a star value).
- No IndexedDB schema migration; `rating` remains a number.
- No new SW/client APIs or dependencies.
- Out of scope: allowing bare `0` as a rated value (empty UI still maps `null` → displayed 0); numeric text readout; replacing `vue3-star-ratings`; skip semantics redesign; rating filters/sorts; export/import.
